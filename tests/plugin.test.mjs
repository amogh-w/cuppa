// node --test tests/plugin.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { KIT_MASTERS } from "../scripts/harness.mjs";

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

test("every kit master exists", () => {
  for (const [name, rel] of Object.entries(KIT_MASTERS)) assert.ok(existsSync(join(root, rel)), `${name}: ${rel}`);
});
