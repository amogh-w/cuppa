// node --test tests/commands.test.mjs
// The slash commands in commands/ are thin routes to a skill or a cuppa.mjs command; check that every route exists.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dirname, "..");
const dir = join(root, "commands");
const commands = readdirSync(dir).filter((f) => f.endsWith(".md")).map((f) => f.slice(0, -3)).sort();
const text = (n) => readFileSync(join(dir, `${n}.md`), "utf8");

const cuppaSkills = readdirSync(join(root, "skills"));
// Skills that live in the outside plugins cuppa's marketplace installs (their code stays upstream).
const outsideSkills = ["impeccable", "animate", "review-animations", "gestures", "fix-layout-shift", "better-accessibility",
  "humanizer", "grill-with-docs", "tdd", "code-review", "diagnosing-bugs"];
const marketplace = JSON.parse(readFileSync(join(root, ".claude-plugin", "marketplace.json"), "utf8")).plugins.map((p) => p.name);
const scriptCommands = readFileSync(join(root, "scripts", "cuppa.mjs"), "utf8").match(/case "([a-z]+)"/g).map((c) => c.slice(6, -1));

test("every command has a description, and no command takes a skill's name", () => {
  assert.ok(commands.length >= 20, commands.join(", "));
  for (const n of commands) {
    assert.match(text(n), /^---\ndescription: .+\n/, `${n}: needs a description`);
    assert.ok(!cuppaSkills.includes(n), `${n}: clashes with the skill /cuppa:${n}`);
  }
});

test("ask and help list every command, so the router never misses one", () => {
  for (const router of ["ask", "help"]) {
    for (const n of commands) assert.match(text(router), new RegExp("`/cuppa:" + n + "[ `]"), `${router} is missing /cuppa:${n}`);
  }
});

test("every skill a command names exists, in cuppa or in a plugin its marketplace installs", () => {
  for (const n of commands) {
    for (const [, skill] of text(n).matchAll(/the `([a-z0-9-]+)` skill/g)) {
      assert.ok(cuppaSkills.includes(skill) || outsideSkills.includes(skill), `${n}: unknown skill ${skill}`);
    }
    for (const [, plugin] of text(n).matchAll(/\/plugin install ([a-z0-9-]+)@cuppa/g)) {
      assert.ok(marketplace.includes(plugin), `${n}: ${plugin} is not in the marketplace`);
    }
  }
});

test("every cuppa.mjs command a slash command runs exists", () => {
  for (const n of commands) {
    if (!text(n).includes("cuppa.mjs")) continue;
    for (const [, sub] of text(n).matchAll(/[Rr]un `([a-z]+)[ `]/g)) {
      assert.ok(scriptCommands.includes(sub), `${n}: cuppa.mjs has no "${sub}" command`);
    }
  }
});
