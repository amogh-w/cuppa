#!/usr/bin/env node
// cuppa's command line: copies the shared code into the projects listed in cuppa.json, starts new
// projects from the stack guides, and writes learnings back. It guides; it never fails a project (ADR 0004).
//
//   node cuppa.mjs sync [--write]      list what differs from the masters; with --write, copy them over
//   node cuppa.mjs modules             list the shared modules, their stacks and which projects take them
//   node cuppa.mjs init <dir> --id <id> --stack <a[,b]> [--force]   write CLAUDE.md, README.md and each stack's starter files
//   node cuppa.mjs register <dir> [--id <id>] [--stack <a[,b]>]   add an existing project to projects.local.json
//   node cuppa.mjs projects            list the projects on this machine that use cuppa (projects.local.json, git-ignored)
//   node cuppa.mjs learn (--topic <t> | --stack <s>) --title "<fact>" --detail "<text>" [--found ..] [--use ..] [--about ..]
//                                        add a playbook or stack-guide entry (source repo only; --about is needed for a new topic;
//                                        refused if it names a registered project)
//   node cuppa.mjs release [--bump patch|minor|major]   bump the plugin version so `/plugin update` picks up changes
//
// The masters are in shared/ (code) and skills/stacks/*/files (starter files), found relative to this file, so
// the script behaves the same from the source repo and from the plugin cache. Edit masters in the source repo.
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { basename, dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { addEntry, bumpVersion, isSourceRepo, projectTerms } from "./playbook.mjs";

const PLUGIN_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

// CRLF checkouts must not count as drift.
const norm = (p) => readFileSync(p, "utf8").replace(/\r\n/g, "\n");

/** The projects that take shared code, from cuppa.json (or harness.json, its name before 0.12). */
export function loadProjects(root = PLUGIN_ROOT) {
  const file = ["cuppa.json", "harness.json"].map((f) => join(root, f)).find(existsSync);
  if (!file) {
    throw new Error(`No cuppa.json in ${root}. Copy cuppa.example.json to cuppa.json and list your projects.`);
  }
  const projects = JSON.parse(readFileSync(file, "utf8")).projects;
  for (const p of projects) p.root = resolve(p.root);
  return projects;
}

/** This machine's list of projects that use cuppa. It lives beside cuppa.json, is git-ignored, and only ever feeds
 *  local commands (`projects`, and the check that keeps project names out of learnings). Returns [] when absent. */
export const REGISTRY = "projects.local.json";
export function loadRegistry(root = PLUGIN_ROOT) {
  const file = join(root, REGISTRY);
  return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")).projects ?? [] : [];
}

/** Add or update a project in the registry, keyed by its folder. Returns "added" or "updated". */
export function registerProject(root, { dir, id, stacks = [] }) {
  const projects = loadRegistry(root);
  const abs = resolve(dir);
  const entry = { id: id || basename(abs), root: abs, stacks, added: new Date().toISOString().slice(0, 10) };
  const i = projects.findIndex((p) => resolve(p.root) === abs);
  if (i >= 0) projects[i] = { ...projects[i], ...entry, added: projects[i].added ?? entry.added };
  else projects.push(entry);
  writeFileSync(join(root, REGISTRY), JSON.stringify({ projects }, null, 2) + "\n");
  return i >= 0 ? "updated" : "added";
}

/** Every project this machine knows about (registry and cuppa.json), for keeping their names out of learnings. */
export function knownProjects(root = PLUGIN_ROOT) {
  let synced = [];
  try { synced = loadProjects(root); } catch { /* no cuppa.json */ }
  return [...loadRegistry(root), ...synced];
}


/** The text between `<!-- cuppa:NAME:start -->` and `<!-- cuppa:NAME:end -->` in a file, or null without markers. */
export function readRegion(text, name) {
  const start = `<!-- cuppa:${name}:start -->`;
  const end = `<!-- cuppa:${name}:end -->`;
  const a = text.indexOf(start);
  const b = text.indexOf(end);
  if (a < 0 || b < a) return null;
  return { head: text.slice(0, a + start.length), inner: text.slice(a + start.length, b), tail: text.slice(b) };
}

/** The shared modules: one folder per module under shared/, described by its module.json (summary, files,
 *  requires). Adding a module is adding a folder; nothing here lists them. */
export function sharedModules(root = PLUGIN_ROOT) {
  const base = join(root, "shared");
  const mods = {};
  if (!existsSync(base)) return mods;
  for (const e of readdirSync(base, { withFileTypes: true })) {
    const manifest = join(base, e.name, "module.json");
    if (!e.isDirectory() || !existsSync(manifest)) continue;
    const j = JSON.parse(readFileSync(manifest, "utf8"));
    const stack = [j.stack ?? []].flat();
    mods[e.name] = { name: e.name, dir: join(base, e.name), summary: j.summary ?? "", stack, files: j.files ?? [], requires: j.requires ?? [] };
  }
  return mods;
}

/** The master of a shared file: inside a module folder, else loose in shared/ (kept for old setups). */
function sharedSource(mods, root, file) {
  for (const m of Object.values(mods)) if (m.files.includes(file)) return join(m.dir, file);
  return join(root, "shared", file);
}

/** Every file cuppa copies into one project: { label, src, dst, state }. Regions are shared snippets kept
 *  between marker comments inside a project's own file (a page that cannot include files at build time). */
export function inspect(project, root = PLUGIN_ROOT) {
  const items = [];
  const mods = sharedModules(root);
  // "modules": { "pairing": { "rs": "src", "js": "web" } } takes a whole module, one folder per file type, so a file
  // added to the module later arrives with the next sync. "shared" still maps single files to exact paths.
  const want = new Map();
  for (const [name, dirs] of Object.entries(project.modules ?? {})) {
    const m = mods[name];
    if (!m) { items.push({ label: `module ${name}`, problem: "no such module in shared/" }); continue; }
    for (const need of m.requires) {
      if (!project.modules[need]) items.push({ label: `module ${name}`, problem: `needs the "${need}" module` });
    }
    for (const f of m.files) {
      if (project.regions?.[f]) continue; // kept inside the project's own page instead
      const dir = dirs[extname(f).slice(1)];
      if (dir === null) continue; // the project opts out of this file type
      if (dir === undefined) items.push({ label: f, problem: `module "${name}" has no folder for .${extname(f).slice(1)} files` });
      else want.set(f, join(dir, f));
    }
  }
  for (const [f, rel] of Object.entries(project.shared ?? {})) want.set(f, rel);
  for (const [f, rel] of want) items.push({ label: f, src: sharedSource(mods, root, f), dst: join(project.root, rel) });
  for (const [f, spec] of Object.entries(project.regions ?? {})) {
    items.push({ label: `${f} in ${spec.file}`, src: sharedSource(mods, root, f), dst: join(project.root, spec.file), region: spec.marker });
  }
  for (const it of items) {
    if (it.problem) it.state = it.problem;
    else if (!existsSync(it.dst)) it.state = "missing";
    else if (it.region) {
      const r = readRegion(norm(it.dst), it.region);
      it.state = !r ? "no markers" : r.inner.trim() === norm(it.src).trim() ? "same" : "differs";
    } else it.state = norm(it.dst) === norm(it.src) ? "same" : "differs";
  }
  return items;
}

/** List (and with `write`, repair) what differs from the masters in every project. Returns { drift, lines }. */
export function sync(projects, { write = false, root = PLUGIN_ROOT } = {}) {
  const lines = [];
  let drift = 0;
  for (const project of projects) {
    if (!existsSync(project.root)) {
      lines.push(`error  ${project.name}: project folder not found: ${project.root}`);
      drift++;
      continue;
    }
    for (const it of inspect(project, root)) {
      if (it.state === "same") continue;
      drift++;
      if (it.problem) { lines.push(`error  ${project.name}: ${it.label}: ${it.problem}`); continue; }
      lines.push(`${write ? "update" : "drift "} ${project.name}: ${it.label}${it.state === "same" ? "" : ` (${it.state})`}`);
      if (write && it.region) {
        const raw = readFileSync(it.dst, "utf8");
        const crlf = raw.includes("\r\n");
        const r = readRegion(raw.replace(/\r\n/g, "\n"), it.region);
        if (!r) { lines.push(`error  ${project.name}: add <!-- cuppa:${it.region}:start --> and <!-- cuppa:${it.region}:end --> to ${it.label.split(" in ")[1]} first`); continue; }
        const text = `${r.head}\n${norm(it.src).trim()}\n${r.tail}`;
        writeFileSync(it.dst, crlf ? text.replace(/\n/g, "\r\n") : text);
      } else if (write) {
        mkdirSync(dirname(it.dst), { recursive: true });
        copyFileSync(it.src, it.dst);
      }
    }
  }
  return { drift, lines };
}

/** One line per shared module with the projects that take it (by "modules" or by mapping all its files). */
export function moduleReport(projects, root = PLUGIN_ROOT) {
  const mods = sharedModules(root);
  return Object.values(mods).map((m) => {
    const users = projects.filter((p) => p.modules?.[m.name] || m.files.every((f) => p.shared?.[f] || p.regions?.[f])).map((p) => p.id);
    const needs = m.requires.length ? ` (needs ${m.requires.join(", ")})` : "";
    return `${m.name.padEnd(12)} ${m.summary}${needs}
             stack: ${m.stack.join(", ") || "any"}
             files: ${m.files.join(", ")}
             used by: ${users.join(", ") || "no project yet"}`;
  });
}

/** The stacks a project can be built with: the folders in skills/stacks that hold a guide.md. */
export function stackNames(root = PLUGIN_ROOT) {
  const base = join(root, "skills", "stacks");
  if (!existsSync(base)) return [];
  return readdirSync(base, { withFileTypes: true }).filter((e) => e.isDirectory() && existsSync(join(base, e.name, "guide.md"))).map((e) => e.name);
}

/** Start a project: templates/ (CLAUDE.md, README.md) with {{id}}, {{name}}, {{cuppa}} and {{stacks}} filled, then each
 *  stack's files/ folder. Never overwrites without `force`. */
export function init(dir, id, { stacks = [], force = false, root = PLUGIN_ROOT } = {}) {
  const known = stackNames(root);
  if (!stacks.length) throw new Error(`init needs --stack (one or more of: ${known.join(", ")})`);
  for (const s of stacks) if (!known.includes(s)) throw new Error(`no stack "${s}" (known: ${known.join(", ")})`);
  const made = [];
  // {{cuppa}} is the plugin's source repo, so a scaffolded CLAUDE.md points at the real masters.
  const fill = (s) => s.replaceAll("{{id}}", id).replaceAll("{{name}}", id).replaceAll("{{cuppa}}", root).replaceAll("{{stacks}}", stacks.join(", "));
  const put = (rel, text) => {
    const dst = join(dir, rel);
    if (existsSync(dst) && !force) return made.push(`skip   ${rel} (exists, use --force)`);
    mkdirSync(dirname(dst), { recursive: true });
    writeFileSync(dst, text);
    made.push(`create ${rel}`);
  };
  for (const f of ["CLAUDE.md", "README.md"]) put(f, fill(readFileSync(join(root, "templates", f), "utf8")));
  for (const s of stacks) {
    const files = join(root, "skills", "stacks", s, "files");
    if (!existsSync(files)) continue;
    for (const f of readdirSync(files)) put(f, readFileSync(join(files, f), "utf8"));
  }
  return made;
}

export function main(argv) {
  const [cmd, ...rest] = argv;
  const flag = (f) => rest.includes(f);
  const value = (f) => (rest.includes(f) ? rest[rest.indexOf(f) + 1] : undefined);
  console.log(`cuppa (plugin root: ${PLUGIN_ROOT})`);
  switch (cmd) {
    case "sync": {
      const write = flag("--write");
      const { drift, lines } = sync(loadProjects(), { write });
      lines.forEach((l) => console.log(l));
      console.log(
        drift ? (write ? `${drift} file(s) updated.` : `${drift} file(s) differ. Run: node cuppa.mjs sync --write`) : "Everything matches the masters.",
      );
      return 0; // a report, never a gate
    }
    case "modules": {
      let projects = [];
      try { projects = loadProjects(); } catch { /* no cuppa.json: the catalog still prints */ }
      moduleReport(projects).forEach((l) => console.log(l));
      return 0;
    }
    case "lint": // removed in 0.9.0; kept so older projects' check.ps1 still passes
      console.log("UI lint was removed: the design skills judge the UI now. Delete the UI lint step from scripts/check.ps1.");
      return 0;
    case "init": {
      const dir = rest.find((a) => !a.startsWith("--") && a !== value("--id") && a !== value("--stack"));
      const id = value("--id");
      const stacks = (value("--stack") ?? "").split(",").map((x) => x.trim()).filter(Boolean);
      if (!dir || !id) return console.error("usage: cuppa.mjs init <dir> --id <id> --stack <a[,b]> [--force]") ?? 2;
      try {
        init(resolve(dir), id, { stacks, force: flag("--force") }).forEach((l) => console.log(l));
      } catch (e) {
        return console.error(e.message) ?? 2;
      }
      if (isSourceRepo(PLUGIN_ROOT)) console.log(`${registerProject(PLUGIN_ROOT, { dir, id, stacks })} ${id} in ${REGISTRY} (git-ignored)`);
      console.log(`Next: if it takes shared code, add "${id}" to cuppa.json (see skills/stacks/references/new-project.md), then run sync.`);
      return 0;
    }
    case "register": {
      const dir = rest.find((a) => !a.startsWith("--") && a !== value("--id") && a !== value("--stack"));
      if (!dir) return console.error("usage: cuppa.mjs register <dir> [--id <id>] [--stack <a[,b]>]") ?? 2;
      if (!isSourceRepo(PLUGIN_ROOT)) return console.error("register writes to the source repo's git-ignored projects.local.json; run it from the clone.") ?? 2;
      const stacks = (value("--stack") ?? "").split(",").map((x) => x.trim()).filter(Boolean);
      const id = value("--id") || basename(resolve(dir));
      console.log(`${registerProject(PLUGIN_ROOT, { dir, id, stacks })} ${id} in ${REGISTRY} (git-ignored)`);
      return 0;
    }
    case "projects": {
      const list = loadRegistry();
      if (!list.length) console.log(`No projects in ${REGISTRY} yet. init adds new ones; register <dir> adds older ones.`);
      for (const p of list) console.log(`${p.id.padEnd(20)} ${(p.stacks ?? []).join(",").padEnd(14)} ${p.root}`);
      return 0;
    }
    case "learn": {
      if (!isSourceRepo(PLUGIN_ROOT)) {
        console.error("learn writes to the plugin's source repo, but this copy is not a git checkout (the plugin cache?). Run cuppa.mjs from the source repo.");
        return 2;
      }
      try {
        const { file, created } = addEntry(PLUGIN_ROOT, {
          topic: value("--topic"), stack: value("--stack"), title: value("--title"), found: value("--found"),
          detail: value("--detail"), use: value("--use"), about: value("--about"),
          avoid: projectTerms(knownProjects()),
        });
        console.log(`${created ? "created" : "added to"} ${file}`);
        console.log("Next: when you are done adding, run `cuppa.mjs release`, commit, push, then `/plugin update cuppa@cuppa` wherever else it is used.");
        return 0;
      } catch (e) {
        console.error(e.message);
        console.error('usage: cuppa.mjs learn (--topic <topic> | --stack <stack>) --title "<fact>" --detail "<text>" [--found "<how>"] [--use "<when>"] [--about "<index line, new topics only>"]');
        return 2;
      }
    }
    case "release": {
      if (!isSourceRepo(PLUGIN_ROOT)) return console.error("release works only in the plugin's source repo (a git checkout).") ?? 2;
      const { from, to } = bumpVersion(PLUGIN_ROOT, value("--bump") ?? "patch");
      console.log(`version ${from} -> ${to} in .claude-plugin/plugin.json`);
      console.log("Next: commit, push, then `/plugin update cuppa@cuppa` in every place the plugin is installed.");
      return 0;
    }
    default:
      console.error("usage: cuppa.mjs sync [--write] | modules | init <dir> --id <id> --stack <a[,b]> [--force] | register <dir> | projects | learn (--topic|--stack) ... | release [--bump patch|minor|major]");
      return 2;
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
