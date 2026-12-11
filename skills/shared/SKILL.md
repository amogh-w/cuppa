---
name: shared
description: The shared code library and the tool that copies it into projects. Ready-made modules (pairing, dashboard, tray, sleep timer, network guard, phone link, event log, the Tailwind UI kit, and whatever gets added), each tagged with the stacks it is for. Use when an app needs one of those features, when changing a module or the UI kit (`shared/ui-kit`), when a feature turns up in a second app and should become a module, or when syncing shared code into projects. Triggers on "shared module", "shared code", "add a module", "sync the projects", "sync the kit", "harness", "pairing", "tray", "sleep timer", "netguard", "applog".
---

# cuppa shared

A module is a feature more than one app needs, written once and copied into each project. The folders are the catalog:

```sh
node "$CUPPA_HOME/scripts/harness.mjs" modules      # what each does, its stacks, files, requirements, who uses it
```
```powershell
node "$env:CUPPA_HOME\scripts\harness.mjs" modules
```

`<h>` below is that `node … harness.mjs` command. It guides and copies; it never fails a project.

## Before you run anything

Copying needs the source repo (the git checkout of cuppa), not the installed plugin:

1. `CUPPA_HOME` is set and points at a folder with a `.git` and `scripts/harness.mjs`. If not, do not guess a path or clone silently: tell the user to `git clone https://github.com/amogh-w/cuppa` and set `CUPPA_HOME` (the README's Install section has both shells), then carry on.
2. `harness.json` exists there. If not, copy `harness.example.json` and ask which projects to list. It is git-ignored; never commit project names or paths.

## Layout

```
shared/<module>/
  module.json        { "summary": "...", "stack": "rust" | ["rust", "web"], "files": ["a.rs", "a.js"], "requires": ["other"] }
  a.rs, a.js, ...    the masters
  a.test.mjs         tests for JS files, next to them
shared/ui-kit/       the Tailwind UI kit (web stack): kit.css, ui.js, theme.js, icons, gallery; docs in docs/
```

A folder with a `module.json` is a module; nothing else lists it. `stack` names folders in `skills/stacks`. `requires` names modules this one calls into. The UI kit has no `module.json`: projects take it through their `kit` section, and its `palette.css` comes from `skills/cuppa-ui/palettes/catppuccin/`.

## Taking shared code in a project

In the project's entry in `harness.json`, name each module with one folder per file type, and the kit if it uses it:

```json
"kit": { "dir": "web/ui", "files": ["kit.css", "palette.css", "ui.js", "icons.mjs", "theme.js"] },
"modules": { "pairing": { "rs": "src", "js": "web", "html": "web" }, "tray": { "rs": "src" } }
```

`<h> sync` lists what differs from the masters; `<h> sync --write` copies them (and writes the kit's `KIT_VERSION`). A file added to a module later arrives with the next sync. Single files can still be mapped with `"shared": { "a.rs": "src/a.rs" }`, and a snippet kept inside a project's own page goes under `regions` (between `<!-- cuppa:NAME:start -->` and `<!-- cuppa:NAME:end -->`).

## Working with it

- **Masters live here, never in a project.** Edit `shared/<module>/` (or `shared/ui-kit`), run its tests, then `sync --write`. Never edit a project's copy or the plugin cache.
- **A module names nothing from a project.** What differs goes behind a trait or a constant the app supplies. Protocol enums are deliberately not shared.
- **Rust masters** are formatted with the rust stack's config: `rustfmt --edition 2021 --config-path skills/stacks/rust/files/rustfmt.toml <file>`, so they match projects' own formatting.
- **Tests** for JS files run here (`node --test "shared/*/*.test.mjs"`); Rust tests live in the file and run in each project.
- **After changing the kit:** `sync --write`, then rebuild each project's CSS (`npm run build`).
- **Add a module:** `references/new-module.md`. **What is shared and why:** `references/architecture.md`.

Lessons about *how* to build such a feature belong in the stack guides or the `playbook`; the module itself belongs here.
