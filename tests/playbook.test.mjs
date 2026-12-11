// node --test "tests/*.test.mjs"
import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { addEntry, bumpVersion, isSourceRepo, mentions, projectTerms, slug } from "../scripts/playbook.mjs";

let root, refs;

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "cuppa-playbook-"));
  refs = join(root, "skills", "playbook", "references");
  mkdirSync(refs, { recursive: true });
  mkdirSync(join(root, ".claude-plugin"), { recursive: true });
  writeFileSync(join(root, ".claude-plugin", "plugin.json"), '{\n  "version": "0.4.9"\n}\n');
  writeFileSync(
    join(refs, "index.md"),
    "# Index\n\n| Topic | File | Covers |\n|---|---|---|\n| Security | `security.md` | Rules |\n| Kit | `../../cuppa-ui/SKILL.md` | The kit |\n",
  );
  writeFileSync(join(refs, "security.md"), "# Security\n\nIntro.\n\n## Older entry\n\n- **Detail:** old\n");
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

test("a new entry goes first, before the older ones", () => {
  addEntry(root, { topic: "security", title: "Newer entry", detail: "new", found: "a test", use: "always" });
  const text = readFileSync(join(refs, "security.md"), "utf8");
  assert.ok(text.indexOf("## Newer entry") < text.indexOf("## Older entry"));
  assert.match(text, /- \*\*Found by:\*\* a test/);
  assert.match(text, /- \*\*Use it when:\*\* always/);
});

test("with an Entries heading the entry goes right under it", () => {
  writeFileSync(join(refs, "security.md"), "# S\n\n## Checklist\n\n1. a\n\n## Entries\n\n## Older entry\n\n- **Detail:** old\n");
  addEntry(root, { topic: "security", title: "Newer entry", detail: "new" });
  const text = readFileSync(join(refs, "security.md"), "utf8");
  assert.ok(text.indexOf("## Checklist") < text.indexOf("## Newer entry"));
  assert.ok(text.indexOf("## Newer entry") < text.indexOf("## Older entry"));
});

test("a duplicate title is refused", () => {
  assert.throws(() => addEntry(root, { topic: "security", title: "older ENTRY", detail: "x" }), /already exists/);
});

test("a new topic needs --about, creates the file and an index row after the topic rows", () => {
  assert.throws(() => addEntry(root, { topic: "Audio", title: "T", detail: "d" }), /new topic/);
  const r = addEntry(root, { topic: "Audio", title: "T", detail: "d", about: "Sound and music" });
  assert.equal(r.created, true);
  const file = readFileSync(join(refs, "audio.md"), "utf8");
  assert.match(file, /^# Audio/);
  assert.match(file, /## Entries\n\n## T/);
  const index = readFileSync(join(refs, "index.md"), "utf8").split("\n");
  const row = index.findIndex((l) => l.includes("`audio.md`"));
  assert.ok(row > index.findIndex((l) => l.includes("`security.md`")));
  assert.ok(row < index.findIndex((l) => l.includes("cuppa-ui")), "before the pointer rows to other skills");
});

test("missing fields are refused", () => {
  assert.throws(() => addEntry(root, { topic: "security", title: "T" }), /either a topic or a stack/);
  assert.throws(() => addEntry(root, { title: "T", detail: "d" }), /either a topic or a stack/);
  assert.throws(() => addEntry(root, { topic: "security", stack: "rust", title: "T", detail: "d" }), /either a topic or a stack/);
});

test("a stack entry goes under the guide's Entries heading, newest first", () => {
  const guide = join(root, "skills", "stacks", "python", "guide.md");
  mkdirSync(join(guide, ".."), { recursive: true });
  writeFileSync(guide, "# Python\n\n## Setup\n\n- uv\n\n## Entries\n\n## Older\n\n- **Detail:** old\n");
  const r = addEntry(root, { stack: "python", title: "Newer", detail: "new" });
  assert.equal(r.file, guide);
  const text = readFileSync(guide, "utf8");
  assert.ok(text.indexOf("## Setup") < text.indexOf("## Newer") && text.indexOf("## Newer") < text.indexOf("## Older"));
  assert.throws(() => addEntry(root, { stack: "python", title: "newer", detail: "x" }), /already exists in the python guide/);
  assert.throws(() => addEntry(root, { stack: "swift", title: "T", detail: "d" }), /no stack "swift"/);
});

test("bumpVersion changes only the version", () => {
  assert.deepEqual(bumpVersion(root), { from: "0.4.9", to: "0.4.10" });
  assert.deepEqual(bumpVersion(root, "minor"), { from: "0.4.10", to: "0.5.0" });
  assert.deepEqual(bumpVersion(root, "major"), { from: "0.5.0", to: "1.0.0" });
  assert.equal(readFileSync(join(root, ".claude-plugin", "plugin.json"), "utf8"), '{\n  "version": "1.0.0"\n}\n');
  assert.throws(() => bumpVersion(root, "huge"), /unknown part/);
});

test("slug and the source-repo check", () => {
  assert.equal(slug("Windows & Rust!"), "windows-rust");
  assert.equal(isSourceRepo(root), false);
  mkdirSync(join(root, ".git"));
  assert.equal(isSourceRepo(root), true);
});

test("an entry that names a registered project is refused; ordinary words are not", () => {
  const avoid = projectTerms([{ id: "remote-desk", name: "Remote Desk", root: "C:\\Users\\me\\Projects\\RemoteDesk" }, { id: "tv" }]);
  assert.ok(!avoid.includes("tv"), "ids under 4 characters would match ordinary words");
  for (const detail of ["Fixed in remote-desk", "the Remote Desk build", "see C:/Users/me/Projects/RemoteDesk/src", "RemoteDesk had it"]) {
    assert.throws(() => addEntry(root, { topic: "security", title: "T " + detail, detail, avoid }), /one of your projects/, detail);
  }
  assert.equal(mentions("a remote desktop session on tv", avoid), undefined);
  addEntry(root, { topic: "security", title: "General fact", detail: "a remote desktop session", avoid });
  assert.match(readFileSync(join(refs, "security.md"), "utf8"), /## General fact/);
});
