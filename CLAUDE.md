# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository. The README is the pitch; everything detailed lives here.

## What this repo is

The source of the `cuppa` Claude Code plugin: **a guide, not a checker** (`docs/adr/0004-cuppa-guides-never-checks.md`). It takes Claude to the right instructions for whatever is being built and never fails a project. Four skills, one repo:

| Part | Skill | Lives in | Is |
|---|---|---|---|
| cuppa-ui | `cuppa:cuppa-ui` | `skills/cuppa-ui` | **Only a router.** Sends each UI request to one of three design skills in priority order (1. Impeccable, 2. Emil Kowalski, 3. Jakub Krehel) and holds no rules. Its one other part is `palettes/` (Catppuccin now, more later): `palette.css` + `guide.md` per palette. Why: `docs/adr/0003-cuppa-ui-is-only-a-router.md`. |
| stacks | `cuppa:stacks` | `skills/stacks` | How to build each kind of project: one folder per stack (`rust`, `python`, `web`) with a `guide.md` (setup, what is worth running before shipping, learnings) and `files/` that `init` copies. A project can combine stacks. |
| shared | `cuppa:shared` | `skills/shared`, `shared/` | The library of shared modules, one folder each with a `module.json` tagged with its stacks, plus `shared/ui-kit` (the Tailwind UI kit, synced through each project's `kit` section). Also how to sync them into projects. |
| playbook | `cuppa:playbook` | `skills/playbook` | Learnings that hold whatever the stack, by topic (security, reverse engineering, Windows, phone remote apps…). |

`scripts/harness.mjs` is the tool behind them: it copies shared code into projects, starts projects and records learnings. The repo holds the **masters** that projects keep copies of. Never edit a project's copy of kit or shared files; edit the master here, then sync. Never edit `~/.claude/plugins/cache` (a managed snapshot).

`<cuppa repo>` below is the git checkout of this plugin. Set the environment variable `CUPPA_HOME` to it once so any session can find it. `<h>` is `node "$CUPPA_HOME/scripts/harness.mjs"` (PowerShell: `node "$env:CUPPA_HOME\scripts\harness.mjs"`). Terms are in `GLOSSARY.md`.

## Commands

```
node --test "tests/*.test.mjs" "shared/*/*.test.mjs"             # all tests in this repo
node --test tests/harness.test.mjs                               # one test file
node --test --test-name-pattern "<name>" tests/harness.test.mjs  # one test
<h> sync [--write]               # list what differs from the masters; --write copies them and writes KIT_VERSION (always exits 0)
<h> modules                      # the shared modules: summary, stacks, files, requirements, which projects take them
<h> init <dir> --id <id> --stack <a[,b]>   # CLAUDE.md, README.md and the stacks' files/ (never overwrites without --force)
<h> learn --stack <s> --title "<fact>" --detail "<text>"   # an entry in a stack guide
<h> learn --topic <t> --title "<fact>" --detail "<text>"   # a playbook entry (--found, --use; --about for a new topic)
<h> release [--bump patch|minor|major]                     # bump the plugin version so /plugin update sees changes
node scripts/playbook-chart.mjs  # regenerate docs/playbook.svg from the topic files
```

Kit build (from `shared/ui-kit`, after `npm install`): `npm run build` (icons sprite + minified `app.css`), `npm run preview` (gallery on 127.0.0.1:8800). Delete `node_modules` afterwards.

There is no `status`, `check` or real `lint`: `lint` only prints a notice, so older projects' own `check.ps1` that call it still pass.

## Setting up projects

1. Install the plugin (below). For anything in the right column of the table below, also clone this repo and set `CUPPA_HOME`.
2. New project: `<h> init <dir> --id <id> --stack <a[,b]>` (`skills/stacks/references/new-project.md`, which also covers moving an older project).
3. Only for projects that take shared code: copy `harness.example.json` to `harness.json` (git-ignored, holds this machine's paths) and list each one: its root, where it keeps the kit (`kit.dir`, `kit.files`) and which modules it takes (`modules`: a module name and one folder per file type; single files can still go under `shared`). Leftover `ui` or `check` fields are ignored.
4. `<h> sync` lists what differs, `sync --write` copies. Snippets that live inside a project's own file go under `regions`, between `<!-- cuppa:NAME:start -->` and `<!-- cuppa:NAME:end -->`.

| Needs only the install | Needs the clone and `CUPPA_HOME` |
|---|---|
| `cuppa-ui` (routing, palettes) | `init`, `sync`, `modules` |
| `stacks` and `playbook` reading | `shared` modules (they are copied from the clone) |
| | writing learnings (`learn`, `release`) |

If a user asks for something in the right column and `CUPPA_HOME` is unset, do not guess a path or clone for them. Give them the steps (README, Install) and wait.

## Installing and updating

`install.ps1` (Windows) and `install.sh` (macOS, Linux, WSL) add the `cuppa` marketplace from GitHub, then install or update `cuppa@cuppa` and the outside plugins listed in `.claude-plugin/marketplace.json` (`impeccable`, `emil`, `interfaces`, `mattpocock-skills`, all by upstream URL, never vendored). A plugin already installed from another marketplace is skipped. Run again to update, then restart Claude Code. Claude Code only for now; both scripts have an agent switch where others can be added.

| PowerShell / shell | Does |
|---|---|
| `-Scope` / `--scope` `user\|project\|local` | Where to install. Default `user`. |
| `-Repo` / `--repo` `owner/name` | Install from another GitHub repository. |
| `-Reset` / `--reset` | Replace a `cuppa` marketplace that points at a local folder with the GitHub one. Without it the script warns and updates that source. |
| `-NoExtras` / `--no-extras` | Install cuppa only, not the outside plugins. |

Piping with options: `& ([scriptblock]::Create((irm https://raw.githubusercontent.com/amogh-w/cuppa/main/install.ps1))) -Reset`, or `curl -fsSL https://raw.githubusercontent.com/amogh-w/cuppa/main/install.sh | sh -s -- --reset`.

By hand: `/plugin marketplace add amogh-w/cuppa`, then `/plugin install cuppa@cuppa` (and `<name>@cuppa` for each outside plugin). Without installing: `claude --plugin-dir <cuppa repo>`.

Testing the scripts without touching the real setup: set `CLAUDE_CONFIG_DIR` to a temp folder first. Keep `install.sh` LF-only and executable (`git add --chmod=+x install.sh`). The CLI clones the GitHub shorthand over SSH.

## Architecture notes

- **Guide, never gate.** Nothing in cuppa exits non-zero because a project differs or breaks a convention. What to run before shipping is advice in each stack guide; a project's own scripts and CI are the project's.
- `harness.mjs` locates masters relative to itself, so it works from the repo or the plugin cache (except `learn` and `release`, which need a `.git`). `KIT_MASTERS` maps project kit filenames to master paths; the kit version is a hash of the core files plus the palette version. CRLF is normalized before comparing. `init` fills `{{id}}`, `{{name}}`, `{{cuppa}}` (this repo's folder) and `{{stacks}}` in `templates/`, then copies each stack's `files/`.
- **A stack is a folder** `skills/stacks/<name>/` with a `guide.md` (sections Setup, Worth running before you ship, Entries) and optional `files/`. Adding one needs no code change. `learn --stack` writes under its `## Entries`.
- **cuppa-ui is only a router.** It never grows rules, tokens or components. Adding a palette is adding a folder under `skills/cuppa-ui/palettes/`.
- The UI kit (`shared/ui-kit`) is plain shared code for the web stack. Its `palette.css` master is `skills/cuppa-ui/palettes/catppuccin/palette.css`; `shared/ui-kit/src/palette.css` is only a pointer for the preview build.
- Rust files in a shared module are formatted with `skills/stacks/rust/files/rustfmt.toml` (width 120). Each phone remote app supplies only app-specific bits (`PAIRING_COOKIE`, `APP_NAME`, `PairHost`/`AdminHost` impls, tray icon, log folder). Protocol enums are deliberately not shared.

## Shared modules (`shared/`)

Not a crate; modules are copied into projects. The list keeps growing, so it is not written here: **each module is a folder `shared/<module>/` with a `module.json` (summary, stack, files, requires), and `<h> modules` is the catalog.** Adding a module is adding a folder. A project takes one under `modules` in `harness.json`, giving one folder per file type. Recipe: `skills/shared/references/new-module.md`.

## Learnings and how projects feed them back

A lesson about one stack goes in that stack's guide (`learn --stack`); anything else goes in a playbook topic (`learn --topic`). Entries are project-agnostic: state the general fact, and never name a project, its paths or a person. Code more than one app needs goes in `shared/`; the guides only point to it. Format: `skills/playbook/references/entry-template.md`; keep `skills/playbook/references/index.md` current.

The loop:

1. **Write.** A project's session runs `<h> learn ...` against this source repo (`scripts/playbook.mjs` writes the entry at the top of the guide's `## Entries` or the topic file, adds the index row for a new topic, refuses duplicate titles and unknown stacks, and refuses to run without a `.git`, so the plugin cache is never edited). A session that cannot reach the repo gives the user the entry text instead.
2. **Release.** `<h> release` bumps `version` in `.claude-plugin/plugin.json` (`--bump minor` or `major` for bigger or breaking changes). Without a bump Claude Code does not see a change.
3. **Publish.** Commit and push, only when the user asks; nothing here commits or pushes by itself.
4. **Pull.** `/plugin update cuppa@cuppa` in each place the plugin is installed.

`templates/CLAUDE.md` gives projects made with `init` this instruction. Regenerate `docs/playbook.svg` with `node scripts/playbook-chart.mjs` after adding playbook entries.

## Guides

| To | Read |
|---|---|
| Route UI work to Impeccable, Emil or Jakub; palettes | `skills/cuppa-ui/SKILL.md` |
| Build with a stack, start a project, move an older one | `skills/stacks/SKILL.md`, `skills/stacks/references/new-project.md` |
| Write or change a project README | `skills/stacks/references/readme.md` |
| Use, change, add or sync shared code | `skills/shared/SKILL.md`, `skills/shared/references/new-module.md` |
| Understand what is shared and why | `skills/shared/references/architecture.md` |
| Use or change the UI kit | `shared/ui-kit/docs/` |
| Look up or record learnings | `skills/playbook/SKILL.md`, `skills/playbook/references/index.md` |
| Terms and past decisions | `GLOSSARY.md`, `docs/adr/` |
| Install the plugin, the clone and the outside plugins (for people) | `docs/install.md` |
| How cuppa-ui routes (for people) | `docs/cuppa-ui.md` |

## Workflow rules

- While iterating, run only the touched tests (`node --test shared/<name>/<name>.test.mjs`); run all of this repo's tests before committing a change to the plugin.
- After changing kit or shared code: `sync --write`, then rebuild affected projects' CSS (`npm run build`).
- After changing the plugin: `release`, then commit and push when asked, then `/plugin update cuppa@cuppa`.
- `docs/*.svg` (hero, palette, architecture, loop) are hand-edited; only `playbook.svg` is generated. Check a changed SVG by rendering it (headless Chrome `--screenshot`) before committing.
- Commands work on Windows (PowerShell), macOS and Linux; write both forms when a path or env var differs. `harness.json` is yours and not in the repo.
