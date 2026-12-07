#!/usr/bin/env node
// The cuppa harness: keeps the vendored cuppa-ui kit and the shared code identical in every project listed in
// harness.json, runs each project's checks, and scaffolds new projects.
//
//   node harness.mjs status              report drift (exit 1 if anything differs)
//   node harness.mjs sync [--write]      same report; with --write, copy the masters over and write KIT_VERSION
//   node harness.mjs lint [id]           check each project's own UI sources against the cuppa-ui rules (exit 1 on any finding)
//   node harness.mjs check [id]          run scripts/check.ps1 of every project (or one), then the plugin's own tests
//   node harness.mjs modules             list the shared modules and which projects take them
//   node harness.mjs init <dir> --id <id> [--force]   scaffold check script, CI, rustfmt.toml, CLAUDE.md and README.md
//   node harness.mjs learn --topic <t> --title "<fact>" --detail "<text>" [--found ..] [--use ..] [--about ..]
//                                        add a playbook entry (source repo only; --about is needed for a new topic)
//   node harness.mjs release [--bump patch|minor|major]   bump the plugin version so `/plugin update` picks up changes
//
// The masters are skills/cuppa-ui/assets (the kit) and shared/ (code). Both are found relative to this file, so
// the script behaves the same from the source repo and from the plugin cache. Edit masters in the source repo.
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { lintProject } from "./lint.mjs";
import { addEntry, bumpVersion, isSourceRepo } from "./playbook.mjs";

const PLUGIN_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

/** Where each kit file comes from, relative to skills/cuppa-ui/assets. Keys are the file names in a project's kit. */
export const KIT_MASTERS = {
  "kit.css": "src/kit.css",
  "palette.css": "src/palette.css",
  "ui.js": "ui.js",
  "icons.mjs": "scripts/icons.mjs",
  "theme.js": "theme.js",
};
/** The files that define a kit version (theme.js is optional per project). */
const KIT_CORE = ["kit.css", "palette.css", "ui.js", "icons.mjs"];

// CRLF checkouts must not count as drift.
const norm = (p) => readFileSync(p, "utf8").replace(/\r\n/g, "\n");
const sha = (s) => createHash("sha256").update(s).digest("hex").slice(0, 12);

export function loadProjects(root = PLUGIN_ROOT) {
  const file = join(root, "harness.json");
  if (!existsSync(file)) {
    throw new Error(`No harness.json in ${root}. Copy harness.example.json to harness.json and list your projects.`);
  }
  const projects = JSON.parse(readFileSync(file, "utf8")).projects;
  for (const p of projects) p.root = resolve(p.root);
  return projects;
}

export function kitVersion(root = PLUGIN_ROOT) {
  const assets = join(root, "skills", "cuppa-ui", "assets");
  const palette = norm(join(assets, KIT_MASTERS["palette.css"])).match(/palette v([\d.]+)/i)?.[1] ?? "?";
  const hash = sha(KIT_CORE.map((f) => norm(join(assets, KIT_MASTERS[f]))).join("\n"));
  return `cuppa-ui kit ${hash} (catppuccin palette ${palette})\n`;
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
    mods[e.name] = { name: e.name, dir: join(base, e.name), summary: j.summary ?? "", files: j.files ?? [], requires: j.requires ?? [] };
  }
  return mods;
}

/** The master of a shared file: inside a module folder, else loose in shared/ (kept for old setups). */
function sharedSource(mods, root, file) {
  for (const m of Object.values(mods)) if (m.files.includes(file)) return join(m.dir, file);
  return join(root, "shared", file);
}

/** Every file the harness manages in one project: { label, src, dst, state }. Regions are shared snippets kept
 *  between marker comments inside a project's own file (a page that cannot include files at build time). */
export function inspect(project, root = PLUGIN_ROOT) {
  const assets = join(root, "skills", "cuppa-ui", "assets");
  const items = [];
  for (const f of project.kit?.files ?? []) {
    items.push({ label: `kit/${f}`, src: join(assets, KIT_MASTERS[f]), dst: join(project.root, project.kit.dir, f) });
  }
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

/** Report (and with `write`, repair) drift in every project. Returns { drift, lines }. */
export function sync(projects, { write = false, root = PLUGIN_ROOT } = {}) {
  const lines = [];
  let drift = 0;
  const version = kitVersion(root);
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
    if (write && project.kit) writeFileSync(join(project.root, project.kit.dir, "KIT_VERSION"), version);
  }
  return { drift, lines };
}

/** Lint every project's UI sources. Returns { findings, lines }. */
export function lint(projects, only) {
  const lines = [];
  let findings = 0;
  for (const p of projects.filter((x) => !only || x.id === only)) {
    const r = lintProject(p);
    if (r.skipped) { lines.push(`skip   ${p.name}: no "ui" section in harness.json`); continue; }
    for (const f of r.findings) lines.push(`${p.name}: ${f.file}${f.line ? ":" + f.line : ""} [${f.rule}] ${f.msg}`);
    findings += r.findings.length;
  }
  return { findings, lines };
}

/** One line per shared module with the projects that take it (by "modules" or by mapping all its files). */
export function moduleReport(projects, root = PLUGIN_ROOT) {
  const mods = sharedModules(root);
  return Object.values(mods).map((m) => {
    const users = projects.filter((p) => p.modules?.[m.name] || m.files.every((f) => p.shared?.[f] || p.regions?.[f])).map((p) => p.id);
    const needs = m.requires.length ? ` (needs ${m.requires.join(", ")})` : "";
    return `${m.name.padEnd(12)} ${m.summary}${needs}
             files: ${m.files.join(", ")}
             used by: ${users.join(", ") || "no project yet"}`;
  });
}

/** Run each project's check script, then the plugin's own node tests. Returns the number of failures. */
export function check(projects, only, root = PLUGIN_ROOT) {
  let failures = 0;
  for (const p of projects.filter((x) => !only || x.id === only)) {
    console.log(`\n=== ${p.name} ===`);
    const script = join(p.root, p.check ?? "scripts/check.ps1");
    const r = spawnSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", script], { stdio: "inherit" });
    if (r.status !== 0) failures++;
  }
  if (!only) {
    console.log("\n=== cuppa plugin tests ===");
    const r = spawnSync(process.execPath, ["--test", "tests/*.test.mjs", "shared/*/*.test.mjs"], { cwd: root, stdio: "inherit" });
    if (r.status !== 0) failures++;
  }
  return failures;
}

/** Copy templates/ into a new project, filling {{id}} and {{name}}. Never overwrites without `force`. */
export function init(dir, id, { force = false, root = PLUGIN_ROOT } = {}) {
  const made = [];
  // {{cuppa}} is the plugin's source repo, so a scaffolded CLAUDE.md points at the real masters.
  const fill = (s) => s.replaceAll("{{id}}", id).replaceAll("{{name}}", id).replaceAll("{{cuppa}}", root);
  const put = (rel, text) => {
    const dst = join(dir, rel);
    if (existsSync(dst) && !force) return made.push(`skip   ${rel} (exists, use --force)`);
    mkdirSync(dirname(dst), { recursive: true });
    writeFileSync(dst, text);
    made.push(`create ${rel}`);
  };
  const tpl = join(root, "templates");
  const map = { "check.ps1": "scripts/check.ps1", "ci.yml": ".github/workflows/ci.yml", "CLAUDE.md": "CLAUDE.md", "README.md": "README.md" };
  for (const [from, to] of Object.entries(map)) put(to, fill(readFileSync(join(tpl, from), "utf8")));
  put("rustfmt.toml", readFileSync(join(root, "shared", "rustfmt.toml"), "utf8"));
  return made;
}

function main(argv) {
  const [cmd, ...rest] = argv;
  const flag = (f) => rest.includes(f);
  const value = (f) => (rest.includes(f) ? rest[rest.indexOf(f) + 1] : undefined);
  console.log(`cuppa harness (plugin root: ${PLUGIN_ROOT})`);
  switch (cmd) {
    case "status":
    case "sync": {
      const write = cmd === "sync" && flag("--write");
      const { drift, lines } = sync(loadProjects(), { write });
      lines.forEach((l) => console.log(l));
      console.log(
        drift ? (write ? `${drift} file(s) updated.` : `${drift} file(s) differ. Run: node harness.mjs sync --write`) : "Everything matches the masters.",
      );
      return !write && drift ? 1 : 0;
    }
    case "modules": {
      let projects = [];
      try { projects = loadProjects(); } catch { /* no harness.json: the catalog still prints */ }
      moduleReport(projects).forEach((l) => console.log(l));
      return 0;
    }
    case "lint": {
      const { findings, lines } = lint(loadProjects(), rest.find((a) => !a.startsWith("--")));
      lines.forEach((l) => console.log(l));
      console.log(findings ? `${findings} UI finding(s).` : "UI lint clean.");
      return findings ? 1 : 0;
    }
    case "check":
      return check(loadProjects(), rest.find((a) => !a.startsWith("--"))) ? 1 : 0;
    case "init": {
      const dir = rest.find((a) => !a.startsWith("--") && a !== value("--id"));
      const id = value("--id");
      if (!dir || !id) return console.error("usage: harness.mjs init <dir> --id <id> [--force]") ?? 2;
      init(resolve(dir), id, { force: flag("--force") }).forEach((l) => console.log(l));
      console.log(`Next: add "${id}" to harness.json (see skills/harness/references/new-project.md), then run status.`);
      return 0;
    }
    case "learn": {
      if (!isSourceRepo(PLUGIN_ROOT)) {
        console.error("learn writes to the plugin's source repo, but this copy is not a git checkout (the plugin cache?). Run the harness from the source repo.");
        return 2;
      }
      try {
        const { file, created } = addEntry(PLUGIN_ROOT, {
          topic: value("--topic"), title: value("--title"), found: value("--found"),
          detail: value("--detail"), use: value("--use"), about: value("--about"),
        });
        console.log(`${created ? "created" : "added to"} ${file}`);
        console.log("Next: when you are done adding, run `harness.mjs release`, commit, push, then `/plugin update cuppa@cuppa` wherever else it is used.");
        return 0;
      } catch (e) {
        console.error(e.message);
        console.error('usage: harness.mjs learn --topic <topic> --title "<fact>" --detail "<text>" [--found "<how>"] [--use "<when>"] [--about "<index line, new topics only>"]');
        return 2;
      }
    }
    case "release": {
      if (!isSourceRepo(PLUGIN_ROOT)) return console.error("release works only in the plugin's source repo (a git checkout).") ?? 2;
      const { from, to } = bumpVersion(PLUGIN_ROOT, value("--bump") ?? "patch");
      console.log(`version ${from} -> ${to} in .claude-plugin/plugin.json`);
      console.log("Next: run the tests, commit, push, then `/plugin update cuppa@cuppa` in every place the plugin is installed.");
      return 0;
    }
    default:
      console.error("usage: harness.mjs status | sync [--write] | modules | lint [id] | check [id] | init <dir> --id <id> [--force] | learn --topic ... | release [--bump patch|minor|major]");
      return 2;
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
