---
name: shared
description: The shared code library and the tool that copies it into projects. Ready-made modules (pairing, dashboard, tray, sleep timer, network guard, phone link, event log, and whatever gets added), each tagged with the stacks it is for. Use when an app needs one of those features, when changing a module, when a feature turns up in a second app and should become a module, or when syncing shared code into projects. Triggers on "shared module", "shared code", "add a module", "sync the projects", "cuppa.mjs", "pairing", "tray", "sleep timer", "netguard", "applog".
---

# cuppa shared

A module is a feature more than one app needs, written once and copied into each project. The folders are the catalog:

```sh
node "$CUPPA_HOME/scripts/cuppa.mjs" modules      # what each does, its stacks, files, requirements, who uses it
```
```powershell
node "$env:CUPPA_HOME\scripts\cuppa.mjs" modules
```

`<h>` below is that `node … cuppa.mjs` command. It guides and copies; it never fails a project.

## Before you run anything

Copying needs the source repo (the git checkout of cuppa), not the installed plugin:

1. `CUPPA_HOME` is set and points at a folder with a `.git` and `scripts/cuppa.mjs`. If not, do not guess a path or clone silently: tell the user to `git clone https://github.com/amogh-w/cuppa` and set `CUPPA_HOME` (the README's Install section has both shells), then carry on.
2. `cuppa.json` exists there. If not, copy `cuppa.example.json` and ask which projects to list. It is git-ignored; never commit project names or paths.

## Layout

```
shared/<module>/
  module.json        { "summary": "...", "stack": "rust" | ["rust", "web"], "files": ["a.rs", "a.js"], "requires": ["other"] }
  a.rs, a.js, ...    the masters
  a.test.mjs         tests for JS files, next to them
```

A folder with a `module.json` is a module; nothing else lists it. `stack` names folders in `skills/stacks`. `requires` names modules this one calls into.

## Taking shared code in a project

In the project's entry in `cuppa.json`, name each module with one folder per file type:

```json
"modules": { "pairing": { "rs": "src", "js": "web", "html": "web" }, "tray": { "rs": "src" } }
```

`<h> sync` lists what differs from the masters; `<h> sync --write` copies them. A file added to a module later arrives with the next sync. Single files can still be mapped with `"shared": { "a.rs": "src/a.rs" }`, and a snippet kept inside a project's own page goes under `regions` (between `<!-- cuppa:NAME:start -->` and `<!-- cuppa:NAME:end -->`).

## Working with it

- The masters live here. Edit `shared/<module>/`, run its tests, then `sync --write`. Never edit a project's copy or the plugin cache.
- A module names nothing from a project. Whatever differs between apps goes behind a trait or a constant the app supplies. Protocol enums stay in each app.
- Rust masters are formatted with the rust stack's config: `rustfmt --edition 2021 --config-path skills/stacks/rust/files/rustfmt.toml <file>`, so they match projects' own formatting.
- Tests for JS files run here (`node --test "shared/*/*.test.mjs"`); Rust tests live in the file and run in each project.
- To add a module, follow `references/new-module.md`. `references/architecture.md` explains what is shared and why.

Lessons about *how* to build such a feature belong in the stack guides or the `playbook`; the module itself belongs here.
