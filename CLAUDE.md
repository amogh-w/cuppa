# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository. The README is the pitch; everything detailed lives here.

## What this repo is

The source of the `cuppa` Claude Code plugin. Four skills, one repo:

| Part | Skill | Lives in | Is |
|---|---|---|---|
| cuppa-ui | `cuppa:cuppa-ui` | `skills/cuppa-ui` | Tailwind v4 + Catppuccin UI kit, offline, no CDN or webfonts. Masters in `assets/`: `src/kit.css`, `src/palette.css`, `ui.js`, `theme.js`, `scripts/icons.mjs`, `icons.txt`/`icons.svg`. Kept barebones on purpose; it is the **entry point to three external design skills** (Impeccable, Emil Kowalski, Jakub Krehel) that do the heavy lifting: `references/design-skills.md` says when to call each and who wins. |
| shared | `cuppa:shared` | `skills/shared`, `shared/` | The library of shared modules (pairing, dashboard, tray, sleep timer, and whatever is added), one folder each with a `module.json`. |
| harness | `cuppa:harness` | `skills/harness`, `scripts/`, `templates/` | The engine: copies the kit and the shared modules into every project, reports drift, lints and checks them, scaffolds new projects. |
| playbook | `cuppa:playbook` | `skills/playbook` | Project-agnostic learnings by topic. |

The repo holds the **masters** that projects keep copies of. Never edit a project's copy of kit or shared files; edit the master here, then sync. Never edit `~/.claude/plugins/cache` (a managed snapshot).

`<cuppa repo>` below is the git checkout of this plugin. Set the environment variable `CUPPA_HOME` to it once so any session can find it. `<h>` is `node <cuppa repo>\scripts\harness.mjs`.

## Commands

```
node --test "tests/*.test.mjs" "shared/*/*.test.mjs"          # all tests in this repo
node --test tests/lint.test.mjs                               # one test file
node --test --test-name-pattern "<name>" tests/lint.test.mjs  # one test
<h> status                       # drift between masters and projects (exit 1 if any)
<h> sync --write                 # copy masters into projects, write KIT_VERSION
<h> modules                      # the shared modules: summary, files, requirements, which projects take them
<h> lint [id]                    # cuppa-ui rules against a project's own UI sources
<h> check [id]                   # each project's scripts/check.ps1, then this repo's tests
<h> init <dir> --id <id>         # scaffold check.ps1, CI, rustfmt.toml, CLAUDE.md, README.md (never overwrites without --force)
<h> learn --topic <t> --title "<fact>" --detail "<text>"   # add a playbook entry (--found, --use; --about for a new topic)
<h> release [--bump patch|minor|major]                     # bump the plugin version so /plugin update sees changes
node scripts/playbook-chart.mjs  # regenerate docs/playbook.svg from the topic files
```

Kit build (from `skills/cuppa-ui/assets`, after `npm install`): `npm run build` (icons sprite + minified `app.css`), `npm run preview` (gallery on 127.0.0.1:8800).

## Setting up projects

1. Install the plugin (below) and clone this repo; the commands run from the clone.
2. Copy `harness.example.json` to `harness.json` (git-ignored, holds this machine's paths) and list each project: its root, where it keeps the kit (`kit.dir`, `kit.files`), which shared modules it takes (`modules`: a module name and one folder per file type; single files can still go under `shared`), its check script, and an optional `ui` section for `lint` (`sources`, `icons`, `prefix`, `themeRef`, `legacyKeys`).
3. `<h> status` shows drift, `sync --write` repairs it. A project that should not have a module yet leaves it out of `modules`; `status` only checks what is mapped.
4. Snippets that live inside a project's own file go under `regions` and sit between `<!-- cuppa:NAME:start -->` and `<!-- cuppa:NAME:end -->` markers.

Only want the kit? Skip the harness; the `cuppa-ui` skill works on its own.

What works from the plugin install alone versus a clone with `CUPPA_HOME`:

| Needs only the install | Needs the clone and `CUPPA_HOME` |
|---|---|
| `cuppa-ui` (copy the kit into a project, build it) | `harness` (`status`, `sync`, `modules`, `lint`, `check`, `init`) |
| `playbook` reading (index and topic files) | `shared` modules (they are copied from the clone) |
| | `playbook` writing (`learn`, `release`) |

If a user asks for something in the right column and `CUPPA_HOME` is unset, do not guess a path or clone for them. Give them the steps (README, Install) and wait.

## Installing and updating

`install.ps1` (Windows) and `install.sh` (macOS, Linux, WSL) add the `cuppa` marketplace from GitHub, then install `cuppa@cuppa` or update it if present. Run again to update, then restart Claude Code. Claude Code only for now; both scripts have an agent switch where others can be added.

| PowerShell / shell | Does |
|---|---|
| `-Scope` / `--scope` `user\|project\|local` | Where to install. Default `user`. |
| `-Repo` / `--repo` `owner/name` | Install from another GitHub repository. |
| `-Reset` / `--reset` | Replace a `cuppa` marketplace that points at a local folder with the GitHub one. Without it the script warns and updates that source. |

Piping with options: `& ([scriptblock]::Create((irm https://raw.githubusercontent.com/amogh-w/cuppa/main/install.ps1))) -Reset`, or `curl -fsSL https://raw.githubusercontent.com/amogh-w/cuppa/main/install.sh | sh -s -- --reset`.

By hand: `/plugin marketplace add amogh-w/cuppa`, then `/plugin install cuppa@cuppa`. Without installing: `claude --plugin-dir <cuppa repo>`.

Testing the scripts without touching the real setup: set `CLAUDE_CONFIG_DIR` to a temp folder first. Keep `install.sh` LF-only and executable (`git add --chmod=+x install.sh`). The CLI clones the GitHub shorthand over SSH.

## Architecture notes

- `harness.mjs` locates masters relative to itself, so it works from the repo or the plugin cache (except `learn` and `release`, which need a `.git`). `KIT_MASTERS` maps project kit filenames to master paths; the kit version is a hash of the core files plus the palette version. CRLF is normalized before comparing, so line endings never count as drift. `init` fills `{{id}}`, `{{name}}` and `{{cuppa}}` (this repo's folder) in `templates/`.
- `lint.mjs` enforces the cuppa-ui rules over each project's `ui.sources`: no hex colors (only the `theme-color` meta), CDN or external URLs, or emoji; icon names must be in `icons.txt`; durations, easings and animated properties on the motion scale; radii and type sizes on the kit scale; surfaces in the right layer; `innerHTML` only with literals, `esc()`, `raw()` or `ico()`; `aria-label` on icon-only buttons; one theme switcher; storage keys with the app prefix. Every finding fails.
- **cuppa-ui stays barebones.** It holds tokens, base components, the theme switcher and the motion scale. Critique, polish, animation craft and accessibility are left to the external design skills that `cuppa:cuppa-ui` routes to; the plugin never installs or vendors them (third-party code, Impeccable hooks). Do not grow the kit with what those skills teach; a class joins `kit.css` only when every app needs it. The kit's tokens outrank all three skills; their disagreements are settled once in `references/design-skills.md` (new ones by star count) and the numbers live in `references/motion.md`. To change a decision, edit both, mirror anything mechanical in `lint.mjs` with a test.
- A UI rule lives once, in the cuppa-ui skill (`references/motion.md` for motion). To change one: change the skill, mirror it in `lint.mjs` with a test in `tests/lint.test.mjs`, run `lint`, fix what it finds in the projects. Project docs point at the skill and never restate numbers.
- The theme is one file, `theme.js`: it stores `ui-flavor`, `ui-accent`, `ui-radius` (tight, regular, soft); no app writes a second switcher. Motion numbers live only in `references/motion.md`.
- Rust files in a shared module are formatted with `shared/rustfmt.toml` (width 120): `rustfmt --edition 2021 <file>`, otherwise projects' `cargo fmt --check` reports drift. Each project supplies only app-specific bits (`PAIRING_COOKIE`, `APP_NAME`, `PairHost`/`AdminHost` impls, tray icon, log folder). Protocol enums are deliberately not shared.
- Deeper background and recipes are in `skills/harness/references/` (`architecture.md`, `new-project.md`, `readme.md`) and `skills/shared/references/new-module.md`.

## Shared modules (`shared/`)

Ready-made code for apps with a Rust (axum) server and a phone web app. Not a crate; modules are copied into projects. The list keeps growing, so it is not written here: **each module is a folder `shared/<module>/` with a `module.json` (summary, files, requires), and `<h> modules` is the catalog.** Adding a module is adding a folder; no table, engine file or doc needs editing. A project takes one under `modules` in `harness.json`, giving one folder per file type. Recipe: `skills/shared/references/new-module.md`.

## The playbook and how projects feed learnings back

The `playbook` skill holds learnings from every project: reverse engineering, new apps, platform and protocol facts. Entries are project-agnostic: group them by topic, state the general fact, and never name a project, its paths or a person. Code more than one app needs goes in `shared/`; the playbook only points to it. Format: `skills/playbook/references/entry-template.md`; keep `references/index.md` current.

The loop:

1. **Write.** A project's session runs `<h> learn ...` against this source repo (`scripts/playbook.mjs` writes the entry at the top of the topic file, adds the index row for a new topic, refuses duplicate titles, and refuses to run without a `.git`, so the plugin cache is never edited). A session that cannot reach the repo gives the user the entry text instead.
2. **Release.** `<h> release` bumps `version` in `.claude-plugin/plugin.json` (`--bump minor` or `major` for bigger or breaking changes). Without a bump Claude Code does not see a change.
3. **Publish.** Run the tests, commit and push. Only when the user asks; nothing here commits or pushes by itself.
4. **Pull.** `/plugin update cuppa@cuppa` in each place the plugin is installed.

`templates/CLAUDE.md` gives projects made with `init` this instruction. Regenerate `docs/playbook.svg` with `node scripts/playbook-chart.mjs` after adding entries.

## Guides

| To | Read |
|---|---|
| Use or extend the UI kit | `skills/cuppa-ui/SKILL.md` |
| Review, polish or animate a UI with Impeccable, Emil or Jakub | `skills/cuppa-ui/references/design-skills.md` |
| Install the plugin, the clone and the design skills (for people) | `docs/install.md` |
| Use cuppa-ui day to day (for people) | `docs/cuppa-ui.md` |
| Sync or check projects | `skills/harness/SKILL.md` |
| Use, change or add a shared module | `skills/shared/SKILL.md` |
| Look up or record learnings | `skills/playbook/SKILL.md`, `skills/playbook/references/index.md` |
| Add a feature more than one app needs | `skills/shared/references/new-module.md` |
| Start a new project | `skills/harness/references/new-project.md` |
| Write or change a project README | `skills/harness/references/readme.md` |
| Understand what is shared and why | `skills/harness/references/architecture.md` |

## Workflow rules

- While iterating, run only the touched tests (`node --test shared/<name>.test.mjs`, or `cargo test <name>` in a project); run the full `check` once before committing.
- After changing kit or shared code: `sync --write`, rebuild affected projects' CSS (`npm run build`), then `check`.
- After changing the plugin: `release`, commit, push, `/plugin update cuppa@cuppa`.
- `docs/*.svg` (hero, palette, architecture, loop) are hand-edited; only `playbook.svg` is generated. Check a changed SVG by rendering it (headless Chrome `--screenshot`) before committing.
- Windows/PowerShell environment. `harness.json` is yours and not in the repo.
