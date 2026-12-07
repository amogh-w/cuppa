---
name: harness
description: The engine that keeps projects in step (copies the cuppa-ui kit and the shared modules into each project, reports drift, lints the UI, runs each project's quality checks, scaffolds new projects). Use when syncing or checking projects, running the projects' quality checks, adding a protocol message, or bringing a new project into the harness. Triggers on "harness", "sync the kit", "sync the projects", "check the projects", "drift", "new project". The shared code itself is the `shared` skill.
---

# cuppa harness

Several projects share a UI kit and some code. The `cuppa` plugin holds the masters and the tooling that keeps every project in step. This skill is the tooling: what it does and how to run it. What the shared code is lives in the `shared` skill; the kit lives in `cuppa-ui`.

## The rule

**Masters live in the plugin's source repo (the git checkout of this plugin, written `<cuppa repo>` below), never in a project and never in the plugin cache.** Set the environment variable `CUPPA_HOME` to that folder once so every session can find it. Projects hold copies. If you find yourself editing a shared module's file or a file in a project's kit folder, stop and edit the master instead, then sync.

Masters:
- cuppa-ui kit: `skills/cuppa-ui/assets` (see the `cuppa-ui` skill).
- Shared modules: `shared/<module>/` (see the `shared` skill; `harness modules` lists them).

## Before you run anything: is it set up?

The harness needs the source repo, not the installed copy. Check first:

1. `CUPPA_HOME` is set and the folder has a `.git` and a `scripts/harness.mjs`. If not, do not guess a path and do not clone silently. Tell the user to run `git clone https://github.com/amogh-w/cuppa`, set `CUPPA_HOME` to that folder (the README's Install section has the commands for PowerShell and shell), then carry on.
2. `harness.json` exists there. If not, copy `harness.example.json` to `harness.json` and ask which projects to list (their roots and what each takes). The file is git-ignored; never put project names or paths anywhere that is committed.

Without a clone only the `cuppa-ui` skill and reading the playbook work. `status`, `sync`, `modules`, `learn` and `release` all need it.

## Commands

Run from anywhere; the script finds the masters relative to itself. `<h>` is `node "$env:CUPPA_HOME\scripts\harness.mjs"` (that is, `<cuppa repo>\scripts\harness.mjs`).

| Command | Does |
|---|---|
| `<h> status` | Reports drift between the masters and every project in `harness.json`. Exit 1 if any. |
| `<h> sync --write` | Copies the masters into the projects and writes each kit's `KIT_VERSION`. |
| `<h> modules` | Lists the shared modules (summary, files, requirements) and which projects take them. |
| `<h> lint [id]` | Checks each project's own UI sources against the cuppa-ui rules (tokens, motion scale, radii, type scale, icons, `innerHTML`, one theme, storage keys). Every finding fails. Also a step of each project's `check.ps1`. |
| `<h> check [id]` | Runs each project's `scripts\check.ps1` (fmt, clippy, tests, page-vs-server contract), then the plugin's own tests. |
| `<h> init <dir> --id <id>` | Scaffolds `scripts\check.ps1`, CI, `rustfmt.toml` and a `CLAUDE.md` for a new project. |
| `<h> learn --topic ... --title ... --detail ...` | Adds a playbook entry (see the `playbook` skill). |
| `<h> release [--bump minor]` | Bumps the plugin version so `/plugin update` sees the change. |

## Workflows

**Testing while iterating:** keep each change's loop short. After an edit, run only the tests of the code you touched:
`cargo test <module_or_test_name>` (or `cargo test --test <file>` for an integration test file) in the project, and
`node --test shared/<module>/<name>.test.mjs` for a shared JS file. Run the full `<h> check` once, right before committing, never
after every edit. Rebuild CSS only after a kit or markup change, and restart a running app only when its server code changed.

**Change shared code:** edit the module's file, run its tests, `sync --write`, then `check`. Details and the Rust formatting rule are in the `shared` skill.

**Change the kit:** edit the cuppa-ui master (its SKILL.md says how), `sync --write`, rebuild each project's CSS (`npm run build`), bump the service worker only if the project says so, then `check`.

**Change a UI rule:** the rule lives once, in the cuppa-ui skill (`references/motion.md` for motion). Change it there, mirror the check in `scripts/lint.mjs` with a test in `tests/lint.test.mjs`, run `lint`, fix what it finds in the projects. Project docs point at the skill and never restate numbers.

**Add a protocol message:** follow the "Adding a protocol message" section of the project's `CLAUDE.md`. The contract fixture, the Rust test's exhaustive `match` and the page scan fail until all three agree.

**Add a shared module** (a feature more than one app needs, like the sleep timer): the `shared` skill, `references/new-module.md`.

**Write or change a README:** `references/readme.md` (section order, the three texts shared by every project, style).

**New project:** `references/new-project.md`.

## After editing the plugin

The installed copy under `~/.claude/plugins/cache` is a snapshot. After changing the plugin, bump `version` in `.claude-plugin/plugin.json` and run `/plugin update cuppa` so Claude Code sees the change. The tooling itself always works from the source repo (`CUPPA_HOME`).

## More

`references/architecture.md` explains what is shared and why. Read it before moving code between the plugin and a project.
