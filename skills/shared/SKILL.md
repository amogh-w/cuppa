---
name: shared
description: The shared code library, ready-made modules copied into every project that needs them (pairing, dashboard, tray, sleep timer, network guard, phone link, event log, the UI kit, and whatever gets added). Use when an app needs one of those features, when using or changing the Tailwind UI kit (`shared/ui-kit`), when changing a module's code, or when a feature turns up in a second app and should become a module. Triggers on "shared module", "shared code", "add a module", "pairing", "tray", "sleep timer", "netguard", "applog".
---

# cuppa shared modules

A module is a feature more than one app needs, written once and copied into each project. The list grows over time, so it is never written out in the docs: **the folders are the catalog.**

```
node <cuppa repo>\scripts\harness.mjs modules     # every module: what it does, its files, what it needs, who uses it
```

**The UI kit** (`shared/ui-kit`: `kit.css`, `ui.js`, `theme.js`, icons, gallery) is the one folder without a `module.json`: projects take it through their `kit` section in `harness.json`, and its docs are in `shared/ui-kit/docs/` (start with `setup.md`). Its colours come from `skills/cuppa-ui/palettes/catppuccin/palette.css`.

Copying modules into projects needs the source repo and `harness.json`; follow "Before you run anything" in the `harness` skill (`CUPPA_HOME`, a clone, a `harness.json`) before syncing.

## How a module is laid out

```
shared/<module>/
  module.json        { "summary": "...", "files": ["a.rs", "a.js"], "requires": ["other-module"] }
  a.rs, a.js, ...    the masters
  a.test.mjs         tests for JS files, next to them
```

Dropping in a folder with a `module.json` adds a module. Nothing in the engine, the docs or `harness.json` lists modules, so no step of adding one touches them. `requires` names modules this one calls into; `status` reports a project that takes a module without its requirements.

## Taking a module in a project

In the project's entry in `harness.json`, name the module and give one folder per file type:

```json
"modules": { "pairing": { "rs": "src", "js": "web", "html": "web" }, "tray": { "rs": "src" } }
```

`sync --write` copies every file the module lists, so a file added to a module later arrives with the next sync. Older setups can still map single files with `"shared": { "a.rs": "src/a.rs" }`, and a snippet that lives inside a project's own page goes under `regions`.

## The rules

- **Masters live here, never in a project.** Edit `shared/<module>/`, then `sync --write`. Never edit a project's copy.
- **A module names nothing from a project.** What differs goes behind a trait the app implements; constants the app supplies stay in the app.
- **Rust masters** are formatted with `shared/rustfmt.toml`: `rustfmt --edition 2021 <file>`, otherwise projects' `cargo fmt --check` reports drift.
- **Tests** for a module run in every project (Rust, in the same file against a mock) or here (`node --test "shared/*/*.test.mjs"`).
- Behavior tied to one app's protocol or platform code stays in that app. Protocol enums are deliberately not shared.

## Working with it

| To | Do |
|---|---|
| See what exists | `harness modules` |
| Change a module | Edit `shared/<module>/`, run its tests, `sync --write`, then `check` |
| Add a module | `references/new-module.md` |
| Take a module in a project | Add it under `modules` in that project's `harness.json` entry, then `sync --write` |

The engine that syncs and checks these is the `harness` skill. Lessons about *how* to build such a feature belong in the `playbook`; the module itself belongs here.
