// node --test "tests/*.test.mjs"
import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { REGISTRY, inspect, init, knownProjects, loadProjects, loadRegistry, moduleReport, readRegion, registerProject, sharedModules, stackNames, sync } from "../scripts/cuppa.mjs";

let dir, root, proj, project;

const put = (path, text) => {
  mkdirSync(join(path, ".."), { recursive: true });
  writeFileSync(path, text);
};

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "cuppa-test-"));
  root = join(dir, "plugin"); // a miniature plugin root with its own masters
  proj = join(dir, "proj");
  put(join(root, "shared", "notes.md"), "// master notes\n");
  put(join(root, "shared", "applog.rs"), "// master applog\n");
  for (const f of ["CLAUDE.md", "README.md"]) put(join(root, "templates", f), `template ${f} for {{name}}\n`);
  put(join(root, "skills", "stacks", "rust", "guide.md"), "# Rust\n\n## Entries\n");
  put(join(root, "skills", "stacks", "rust", "files", "rustfmt.toml"), "max_width = 120\n");
  put(join(root, "skills", "stacks", "web", "guide.md"), "# Web\n\n## Entries\n");
  put(join(root, "skills", "stacks", "notes", "README.md"), "a folder without a guide is not a stack\n");
  project = {
    id: "p",
    name: "P",
    root: proj,
    shared: { "applog.rs": "src/applog.rs", "notes.md": "docs/notes.md" },
  };
  mkdirSync(proj, { recursive: true });
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

test("missing files are reported, and --write creates them", () => {
  const before = sync([project], { root });
  assert.equal(before.drift, 2);
  assert.ok(before.lines.every((l) => l.includes("(missing)")), before.lines.join("\n"));
  assert.equal(existsSync(join(proj, "docs", "notes.md")), false, "a report alone writes nothing");

  const done = sync([project], { root, write: true });
  assert.equal(done.drift, 2);
  assert.equal(readFileSync(join(proj, "src", "applog.rs"), "utf8"), "// master applog\n");
  assert.equal(sync([project], { root }).drift, 0, "after a sync nothing differs");
});

test("a leftover kit section from before 0.13 is ignored", () => {
  const old = { ...project, kit: { dir: "ui", files: ["kit.css", "ui.js"] } };
  assert.deepEqual(inspect(old, root).map((i) => i.label).sort(), ["applog.rs", "notes.md"]);
});

test("an edited project copy counts as drift and is repaired", () => {
  sync([project], { root, write: true });
  writeFileSync(join(proj, "src", "applog.rs"), "// edited in the project\n");
  const states = Object.fromEntries(inspect(project, root).map((i) => [i.label, i.state]));
  assert.equal(states["applog.rs"], "differs");
  assert.equal(states["notes.md"], "same");
  sync([project], { root, write: true });
  assert.equal(readFileSync(join(proj, "src", "applog.rs"), "utf8"), "// master applog\n");
});

test("line endings alone are not drift", () => {
  sync([project], { root, write: true });
  writeFileSync(join(proj, "src", "applog.rs"), "// master applog\r\n");
  assert.equal(sync([project], { root }).drift, 0);
});

test("a missing project folder is an error, not a silent pass", () => {
  const gone = { ...project, root: join(dir, "nope") };
  const r = sync([gone], { root });
  assert.equal(r.drift, 1);
  assert.match(r.lines[0], /project folder not found/);
});

test("a missing cuppa.json says how to create one; an older harness.json still works", () => {
  assert.throws(() => loadProjects(join(dir, "nowhere")), /Copy cuppa\.example\.json to cuppa\.json/);
  put(join(dir, "old", "harness.json"), JSON.stringify({ projects: [{ id: "o", root: "x" }] }));
  assert.equal(loadProjects(join(dir, "old"))[0].id, "o");
  put(join(dir, "old", "cuppa.json"), JSON.stringify({ projects: [{ id: "n", root: "x" }] }));
  assert.equal(loadProjects(join(dir, "old"))[0].id, "n", "cuppa.json wins");
});

test("init writes the templates and the stacks' files, fills the name and never overwrites without force", () => {
  const out = join(dir, "new");
  const first = init(out, "demo", { root, stacks: ["rust"] });
  assert.ok(first.every((l) => l.startsWith("create")), first.join("\n"));
  assert.equal(readFileSync(join(out, "CLAUDE.md"), "utf8"), "template CLAUDE.md for demo\n");
  assert.equal(readFileSync(join(out, "rustfmt.toml"), "utf8"), "max_width = 120\n");
  assert.equal(readFileSync(join(out, "README.md"), "utf8"), "template README.md for demo\n");
  writeFileSync(join(out, "CLAUDE.md"), "mine\n");
  assert.equal(existsSync(join(out, "scripts", "check.ps1")), false, "init adds no check script");
  assert.equal(existsSync(join(out, ".github")), false, "init adds no CI");
  const second = init(out, "demo", { root, stacks: ["rust"] });
  assert.ok(second.every((l) => l.startsWith("skip")));
  assert.equal(readFileSync(join(out, "CLAUDE.md"), "utf8"), "mine\n");
  init(out, "demo", { root, stacks: ["rust"], force: true });
  assert.equal(readFileSync(join(out, "CLAUDE.md"), "utf8"), "template CLAUDE.md for demo\n");
});

test("a region is a shared snippet kept between marker comments in a project's own file", () => {
  put(join(root, "shared", "snippet.html"), "<p>master</p>\n");
  const withRegion = { ...project, regions: { "snippet.html": { file: "page.html", marker: "snip" } } };
  const page = join(proj, "page.html");
  const state = () => inspect(withRegion, root).find((i) => i.region).state;

  writeFileSync(page, "<body>no markers</body>\n");
  assert.equal(state(), "no markers");
  const refused = sync([withRegion], { root, write: true });
  assert.ok(refused.lines.some((l) => l.startsWith("error")), refused.lines.join("\n"));
  assert.equal(readFileSync(page, "utf8"), "<body>no markers</body>\n", "a page without markers is left alone");

  writeFileSync(page, "<body>\n<!-- cuppa:snip:start -->\nold\n<!-- cuppa:snip:end -->\n<footer/></body>\n");
  assert.equal(state(), "differs");
  sync([withRegion], { root, write: true });
  assert.equal(readFileSync(page, "utf8"), "<body>\n<!-- cuppa:snip:start -->\n<p>master</p>\n<!-- cuppa:snip:end -->\n<footer/></body>\n");
  assert.equal(state(), "same");
  assert.equal(readRegion("x", "snip"), null);

  // CRLF pages stay CRLF and still count as in step
  writeFileSync(page, "<body>\r\n<!-- cuppa:snip:start -->\r\nold\r\n<!-- cuppa:snip:end -->\r\n</body>\r\n");
  sync([withRegion], { root, write: true });
  assert.ok(readFileSync(page, "utf8").includes("<p>master</p>\r\n<!-- cuppa:snip:end -->"));
  assert.equal(state(), "same");
});

test("init fills {{cuppa}} with the plugin's own folder and {{stacks}} with the chosen stacks", () => {
  put(join(root, "templates", "CLAUDE.md"), "masters in {{cuppa}}; built with {{stacks}}\n");
  const made = init(join(dir, "new"), "n", { root, stacks: ["rust", "web"] });
  assert.equal(readFileSync(join(dir, "new", "CLAUDE.md"), "utf8"), `masters in ${root}; built with rust, web\n`);
  assert.ok(made.includes("create rustfmt.toml"), "a stack without files/ is fine next to one with");
});

test("init needs a known stack; a stack is a folder with a guide.md", () => {
  assert.deepEqual(stackNames(root).sort(), ["rust", "web"]);
  assert.throws(() => init(join(dir, "new"), "n", { root }), /needs --stack/);
  assert.throws(() => init(join(dir, "new"), "n", { root, stacks: ["swift"] }), /no stack "swift"/);
  assert.throws(() => init(join(dir, "new"), "n", { root, stacks: ["notes"] }), /no stack "notes"/);
});

test("modules report their stacks", () => {
  mod("beta", ["b.rs", "b.js"], { stack: ["rust", "web"] });
  mod("gamma", ["g.py"], { stack: "python" });
  const mods = sharedModules(root);
  assert.deepEqual(mods.beta.stack, ["rust", "web"]);
  assert.deepEqual(mods.gamma.stack, ["python"]);
  assert.match(moduleReport([], root).join("\n"), /stack: rust, web/);
});

const mod = (name, files, extra = {}) => {
  put(join(root, "shared", name, "module.json"), JSON.stringify({ summary: `${name} module`, files, ...extra }));
  for (const f of files) put(join(root, "shared", name, f), `// master ${f}\n`);
};

test("a module is a folder with a module.json; nothing else lists it", () => {
  mod("alpha", ["a.rs", "a.js"]);
  mod("beta", ["b.rs"], { requires: ["alpha"] });
  const mods = sharedModules(root);
  assert.deepEqual(Object.keys(mods).sort(), ["alpha", "beta"]);
  assert.deepEqual(mods.beta.requires, ["alpha"]);
  assert.match(moduleReport([{ id: "p", modules: { alpha: { rs: "src", js: "web" } } }], root).join("\n"), /alpha .*\n.*stack: any\n.*files: a.rs, a.js\n.*used by: p/);
});

test("a project takes a whole module with one folder per file type, and gets files added to it later", () => {
  mod("alpha", ["a.rs", "a.js"]);
  project.modules = { alpha: { rs: "src", js: "web" } };
  const r = sync([project], { write: true, root });
  assert.equal(readFileSync(join(proj, "src", "a.rs"), "utf8"), "// master a.rs\n");
  assert.equal(readFileSync(join(proj, "web", "a.js"), "utf8"), "// master a.js\n");
  assert.equal(sync([project], { root }).drift, 0, r.lines.join("\n"));
  mod("alpha", ["a.rs", "a.js", "a.html"]); // the module grows
  project.modules.alpha.html = "web";
  assert.equal(sync([project], { root }).drift, 1);
});

test("a module problem is an error, not a crash: unknown module, missing requirement, no folder for a file type", () => {
  mod("alpha", ["a.rs"]);
  mod("beta", ["b.rs", "b.js"], { requires: ["alpha"] });
  project.modules = { ghost: {}, beta: { rs: "src" } };
  const text = sync([project], { root }).lines.join("\n");
  assert.match(text, /ghost: no such module/);
  assert.match(text, /beta: needs the "alpha" module/);
  assert.match(text, /no folder for \.js files/);
});

test("a shared file inside a module folder is found by its bare name, so older `shared` maps keep working", () => {
  mod("alpha", ["a.rs"]);
  project.shared = { "a.rs": "src/a.rs" };
  sync([project], { write: true, root });
  assert.equal(readFileSync(join(proj, "src", "a.rs"), "utf8"), "// master a.rs\n");
});

test("a module file the project keeps as a region, or opts out of by type, is not mapped as a file", () => {
  mod("alpha", ["a.rs", "a.html", "a.js"]);
  put(join(proj, "web", "index.html"), ["<!-- cuppa:a:start -->", "<!-- cuppa:a:end -->", ""].join("\n"));
  project.modules = { alpha: { rs: "src", js: null } };
  project.regions = { "a.html": { file: "web/index.html", marker: "a" } };
  const labels = inspect(project, root).map((i) => i.label);
  assert.ok(labels.includes("a.rs") && labels.includes("a.html in web/index.html"));
  assert.ok(!labels.includes("a.js") && !labels.includes("a.html"));
  assert.ok(inspect(project, root).every((i) => !i.problem));
});

test("the repo git-ignores everything machine-specific, so learn, release and sync never leak it", async () => {
  const { execFileSync } = await import("node:child_process");
  const repo = join(import.meta.dirname, "..");
  const ignored = (p) => { try { execFileSync("git", ["check-ignore", "-q", p], { cwd: repo }); return true; } catch { return false; } };
  for (const p of ["cuppa.json", "harness.json", "projects.local.json", "node_modules/x", ".env", ".claude/settings.local.json", "old-history.bundle", "run.log"]) assert.ok(ignored(p), `${p} should be ignored`);
  // What the loop is meant to commit must not be ignored.
  for (const p of ["cuppa.example.json", ".claude-plugin/plugin.json", "skills/playbook/references/index.md", "docs/playbook.svg", "shared/tray/module.json"]) assert.ok(!ignored(p), `${p} must stay tracked`);
});

test("the registry lists projects that use cuppa, one entry per folder, and feeds knownProjects", () => {
  assert.deepEqual(loadRegistry(root), []);
  assert.equal(registerProject(root, { dir: join(dir, "app-one"), id: "app-one", stacks: ["rust"] }), "added");
  assert.equal(registerProject(root, { dir: join(dir, "app-one"), id: "app-one", stacks: ["rust", "web"] }), "updated");
  registerProject(root, { dir: join(dir, "Second") });
  const list = loadRegistry(root);
  assert.equal(list.length, 2);
  assert.deepEqual(list[0].stacks, ["rust", "web"]);
  assert.equal(list[1].id, "Second", "the id defaults to the folder name");
  assert.ok(existsSync(join(root, REGISTRY)));
  put(join(root, "cuppa.json"), JSON.stringify({ projects: [{ id: "synced", root: join(dir, "synced") }] }));
  assert.deepEqual(knownProjects(root).map((p) => p.id), ["app-one", "Second", "synced"]);
});
