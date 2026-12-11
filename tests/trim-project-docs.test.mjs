// node --test tests/trim-project-docs.test.mjs
// Smoke test for the trim-project-docs scripts. They are Python, so it skips on a machine without uv or Python.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const scripts = join(import.meta.dirname, "..", "skills", "trim-project-docs", "scripts");
const works = (cmd, args) => spawnSync(cmd, [...args, "-c", "print(1)"], { encoding: "utf8" }).stdout?.trim() === "1";
const python = works("uv", ["run", "--no-project", "python"]) ? ["uv", ["run", "--no-project", "python"]]
  : works("python3", []) ? ["python3", []] : works("python", []) ? ["python", []] : null;
const skip = python ? false : "no uv or Python on this machine";

const run = (cwd, script, ...args) =>
  spawnSync(python[0], [...python[1], join(scripts, script), ...args], { cwd, encoding: "utf8" });

function repo() {
  const dir = mkdtempSync(join(tmpdir(), "cuppa-trim-"));
  const git = (...a) => execFileSync("git", a, { cwd: dir, stdio: "ignore" });
  git("init", "-q");
  git("config", "user.email", "t@t");
  git("config", "user.name", "t");
  writeFileSync(join(dir, "CLAUDE.md"), "# Repo\n\nRun tests first.\n");
  writeFileSync(join(dir, "notes.md"), "# Notes\n\nInstructions for Claude: keep it short.\n");
  writeFileSync(join(dir, "README.md"), "# Readme\n\nFor people.\n");
  writeFileSync(join(dir, ".gitignore"), "CLAUDE.local.md\n");
  git("add", ".");
  git("commit", "-q", "-m", "init");
  writeFileSync(join(dir, "CLAUDE.md"), "# Repo\n\nRun tests first. Edited.\n");
  writeFileSync(join(dir, "CLAUDE.local.md"), "# Local\n");
  return dir;
}

test("discovery sorts docs into tiers and lists files not in git yet or with uncommitted changes", { skip }, () => {
  const dir = repo();
  try {
    const r = run(dir, "find_steering_docs.py");
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /=== CERTAIN[^\n]*\(2\)[\s\S]*CLAUDE\.local\.md[\s\S]*CLAUDE\.md/);
    assert.match(r.stdout, /=== PROBABLE[^\n]*\(1\)[\s\S]*notes\.md/);
    assert.match(r.stdout, /out of scope unless asked \(1\)[\s\S]*README\.md/);
    assert.match(r.stdout, /NOT IN GIT YET \(1\)[^\n]*\n\s+CLAUDE\.local\.md/);
    assert.doesNotMatch(r.stdout, /\.new/);
    assert.match(r.stdout, /UNCOMMITTED CHANGES \(1\)[\s\S]*\n\s+CLAUDE\.md/);
    assert.match(run(dir, "find_steering_docs.py", "--audit").stdout, /IN SCOPE \(--audit\) \(1\)/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test("trimstate records a snapshot and advises committing it", { skip }, () => {
  const dir = repo();
  try {
    const r = run(dir, "trimstate.py", "snapshot", "--keep", "Run tests first.", "--note", "smoke", "CLAUDE.md", "notes.md");
    assert.equal(r.status, 0, r.stderr);
    assert.ok(existsSync(join(dir, ".trim-project-docs.json")));
    assert.match(r.stdout, /Commit \.trim-project-docs\.json/);
    assert.equal(run(dir, "trimstate.py", "status").status, 0);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test("the skill has no bash scripts left, so it runs the same on Windows", () => {
  assert.equal(existsSync(join(scripts, "find_steering_docs.sh")), false);
});
