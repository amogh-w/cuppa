// node --test tests/plugin.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { sharedModules, stackNames } from "../scripts/cuppa.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

test("outside plugins in the marketplace come from their own repositories, never from a folder here", () => {
  const { plugins } = JSON.parse(readFileSync(join(root, ".claude-plugin", "marketplace.json"), "utf8"));
  for (const p of plugins.filter((x) => x.name !== "cuppa")) {
    assert.equal(typeof p.source, "object", `${p.name}: source must be remote, not a local path`);
    assert.ok(["url", "github", "git-subdir"].includes(p.source.source), `${p.name}: unexpected source ${p.source.source}`);
  }
});

test("cuppa-ui is only a router: SKILL.md and palettes/", () => {
  assert.deepEqual(readdirSync(join(root, "skills", "cuppa-ui")).sort(), ["SKILL.md", "palettes"]);
  for (const name of readdirSync(join(root, "skills", "cuppa-ui", "palettes"))) {
    const dir = join(root, "skills", "cuppa-ui", "palettes", name);
    assert.ok(existsSync(join(dir, "palette.css")) && existsSync(join(dir, "guide.md")), `${name}: needs palette.css and guide.md`);
  }
});

test("the seven skills, and every stack has a guide with an Entries heading", () => {
  assert.deepEqual(readdirSync(join(root, "skills")).sort(), ["commit-style", "cuppa-ui", "md-to-pdf", "playbook", "shared", "stacks", "trim-project-docs"]);
  const stacks = stackNames(root);
  assert.ok(["rust", "python", "web"].every((s) => stacks.includes(s)), stacks.join(", "));
  for (const s of stacks) assert.match(readFileSync(join(root, "skills", "stacks", s, "guide.md"), "utf8"), /^## Entries$/m, s);
});

test("every shared module names the stacks it is for", () => {
  const stacks = stackNames(root);
  for (const m of Object.values(sharedModules(root))) {
    assert.ok(m.stack.length, `${m.name}: add "stack" to module.json`);
    for (const s of m.stack) assert.ok(stacks.includes(s), `${m.name}: unknown stack ${s}`);
  }
});

test("nothing scaffolds or runs a check", () => {
  assert.equal(existsSync(join(root, "templates", "check.ps1")), false);
  assert.equal(existsSync(join(root, "templates", "ci.yml")), false);
});

test("there is no UI kit to sync: colours come from the palettes, components from the design skills", () => {
  assert.equal(existsSync(join(root, "shared", "ui-kit")), false);
});

test("md-to-pdf keeps its fonts out of the repo and out of the plugin folder", () => {
  const py = readFileSync(join(root, "skills", "md-to-pdf", "md_to_pdf.py"), "utf8");
  assert.match(py, /def _fonts_dir\(\)/);
  assert.doesNotMatch(py, /FONTS_DIR = os\.path\.join\(os\.path\.dirname/);
  assert.equal(existsSync(join(root, "skills", "md-to-pdf", "fonts")), false);
});
