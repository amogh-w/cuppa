# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this repo is

The source of the `cuppa` Claude Code plugin. It holds the **masters** for two things that other projects (AppOne, AppTwo: Rust/axum daemons serving a phone PWA) keep copies of:

- **cuppa-ui kit** in `skills/cuppa-ui/assets` (Tailwind v4 + Catppuccin, offline, no CDN/webfonts). Entry points: `src/kit.css`, `src/palette.css`, `ui.js`, `theme.js`, `scripts/icons.mjs`, `icons.txt`/`icons.svg`.
- **Shared code** in `shared/` (pairing, dashboard, tray, sleep timer, netguard, applog, `remote-client.js`, `rustfmt.toml`). These are not a crate here; they are copied into projects' `src/`.
- **Tooling** in `scripts/` (`harness.mjs`, `lint.mjs`), plus `templates/` used by `harness init`, and the two skills in `skills/` (`cuppa-ui`, `harness`).

The plugin is also the user's knowledge base for everything they build. The `playbook` skill (`skills/playbook`) holds learnings from every project (reverse engineering, new apps, platform and protocol facts). When a task ends with something non-obvious learned, add an entry per `skills/playbook/references/entry-template.md` and keep `references/index.md` current. Playbook entries are project-agnostic: group them by topic, state the general fact, and never name a project or its paths. Code both apps need goes in `shared/`; the playbook only points to it.

Never edit a project's copy of kit or shared files; edit the master here, then sync. Do not edit `~/.claude/plugins/cache` (a managed snapshot).

## Commands

```
node --test "tests/*.test.mjs" "shared/*.test.mjs"     # all tests in this repo
node --test tests/lint.test.mjs                        # one test file
node --test --test-name-pattern "<name>" tests/lint.test.mjs   # one test
node scripts/harness.mjs status                        # drift between masters and projects (exit 1 if any)
node scripts/harness.mjs sync --write                  # copy masters into projects, write KIT_VERSION
node scripts/harness.mjs lint [id]                     # cuppa-ui rules against a project's own UI sources
node scripts/harness.mjs check [id]                    # each project's scripts/check.ps1, then this repo's tests
node scripts/harness.mjs init <dir> --id <id>          # scaffold a new project
node scripts/harness.mjs learn --topic <t> --title "<fact>" --detail "<text>"   # add a playbook entry (source repo only)
node scripts/harness.mjs release [--bump minor]        # bump plugin version so /plugin update sees changes
```

Kit build (from `skills/cuppa-ui/assets`, after `npm install`): `npm run build` (icons sprite + minified `app.css`), `npm run preview` (gallery on 127.0.0.1:8800).

`harness.json` (git-ignored, machine-specific project paths) is required for status/sync/lint/check; copy `harness.example.json`.

## Architecture notes

- `harness.mjs` locates masters relative to itself, so it works from the repo or plugin cache. `KIT_MASTERS` maps project kit filenames to master paths; the kit version is a hash of the core files plus the palette version. CRLF is normalized before comparing, so line endings never count as drift.
- `lint.mjs` enforces the cuppa-ui rules (hex colors, CDN URLs, emoji, icons not in `icons.txt`, motion scale, radii/type scale, surface layering, unsafe `innerHTML`, `aria-label` on icon buttons, one theme switcher, storage-key prefix) over each project's `ui.sources`. A UI rule lives once in the cuppa-ui skill (`references/motion.md` for motion); to change one, change the skill, mirror it in `lint.mjs` with a test in `tests/lint.test.mjs`, then run lint on the projects.
- Rust files in `shared/` are formatted with `shared/rustfmt.toml` (width 120): `rustfmt --edition 2021 <file>`, otherwise projects' `cargo fmt --check` reports drift. Each project supplies only app-specific bits (`PAIRING_COOKIE`, `APP_NAME`, `PairHost`/`AdminHost` impls, tray icon, log folder). Protocol enums are deliberately not shared.
- Pair-screen and similar snippets are injected into project files between `<!-- cuppa:NAME:start -->` / `<!-- cuppa:NAME:end -->` markers (`regions` in `harness.json`).
- Deeper background: `skills/harness/references/architecture.md`; recipes for new shared module, new project, README format are in `skills/harness/references/`.

## How projects feed learnings back

Other projects never edit the plugin cache. A project's session runs `learn` against this source repo (`scripts/playbook.mjs` writes the entry and the index row, and refuses to run without a `.git`), then `release` bumps `version`; after a commit and push, `/plugin update cuppa@cuppa` brings it to every install. `templates/CLAUDE.md` gives new projects this instruction. Commit and push only when the user asks.

## Workflow rules

- While iterating, run only the touched tests (`node --test shared/<name>.test.mjs`, or `cargo test <name>` in a project); run the full `check` once before committing.
- After changing kit or shared code: `sync --write`, rebuild affected projects' CSS (`npm run build`), then `check`.
- After changing the plugin, bump `version` in `.claude-plugin/plugin.json` (and `/plugin update cuppa@cuppa`).
- Windows/PowerShell environment; project docs point at the cuppa-ui skill instead of restating design numbers.
