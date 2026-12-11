# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository. The README is the pitch; everything detailed lives here.

## What this repo is

The source of the `cuppa` Claude Code plugin. It points Claude at the right instructions for whatever is being built and never fails a project (`docs/adr/0004-cuppa-guides-never-checks.md`). It has seven skills:

| Part | Skill | Lives in | Is |
|---|---|---|---|
| cuppa-ui | `cuppa:cuppa-ui` | `skills/cuppa-ui` | A router with no rules of its own. It sends each UI request to one of three design skills in priority order (1. Impeccable, 2. Emil Kowalski, 3. Jakub Krehel). It also holds `palettes/`, one folder per palette with `palette.css` and `guide.md` (Catppuccin for now). Background: `docs/adr/0003-cuppa-ui-is-only-a-router.md`. |
| stacks | `cuppa:stacks` | `skills/stacks` | How to build each kind of project. Each stack (`rust`, `python`, `web`) is a folder with a `guide.md` (setup, what to run before shipping, learnings) and a `files/` folder that `init` copies. A project can use several stacks. |
| shared | `cuppa:shared` | `skills/shared`, `shared/` | The shared modules, one folder each with a `module.json` that names its stacks, and how to sync them into projects. |
| playbook | `cuppa:playbook` | `skills/playbook` | Learnings that apply to any stack, grouped by topic (security, reverse engineering, Windows, phone remote apps and more). |
| commit-style | `cuppa:commit-style` | `skills/commit-style` | Commit messages, splitting work into commits and merges, in the owner's style (short past-tense Title Case subjects, no body, no trailers). |
| trim-project-docs | `cuppa:trim-project-docs` | `skills/trim-project-docs` | Trims `CLAUDE.md`/`AGENTS.md`-style docs (planned in plan mode first) or audits every doc for drift (writes directly, reviewed with `git diff`). Used only on request. Its scripts are standard-library Python, run with `uv run --no-project python "${CLAUDE_SKILL_DIR}/scripts/…"` on any OS. |
| md-to-pdf | `cuppa:md-to-pdf` | `skills/md-to-pdf` | A Markdown file to a styled A4 PDF (Playwright and Chromium). Its fonts download once per machine into a per-user cache, never into the repo or the plugin folder. |

`scripts/cuppa.mjs` does the work behind them: it copies shared code into projects, starts projects and records learnings. This repo holds the masters that projects keep copies of. To change a shared file, edit the master here and sync; never edit a project's copy or `~/.claude/plugins/cache`, which is a managed snapshot.

`<cuppa repo>` below is the git checkout of this plugin. Set the environment variable `CUPPA_HOME` to it once so any session can find it. `<h>` is `node "$CUPPA_HOME/scripts/cuppa.mjs"` (PowerShell: `node "$env:CUPPA_HOME\scripts\cuppa.mjs"`). Terms are in `GLOSSARY.md`.

## Commands

```
node --test "tests/*.test.mjs" "shared/*/*.test.mjs"             # all tests in this repo
node --test tests/cuppa.test.mjs                               # one test file
node --test --test-name-pattern "<name>" tests/cuppa.test.mjs  # one test
<h> sync [--write]               # list what differs from the masters; --write copies them (always exits 0)
<h> modules                      # the shared modules: summary, stacks, files, requirements, which projects take them
<h> init <dir> --id <id> --stack <a[,b]>   # CLAUDE.md, README.md and the stacks' files/ (never overwrites without --force); registers it
<h> register <dir> [--id <id>] [--stack <a[,b]>]   # add an existing project to projects.local.json
<h> projects                     # the projects on this machine that use cuppa
<h> learn --stack <s> --title "<fact>" --detail "<text>"   # an entry in a stack guide
<h> learn --topic <t> --title "<fact>" --detail "<text>"   # a playbook entry (--found, --use; --about for a new topic)
<h> release [--bump patch|minor|major]                     # bump the plugin version so /plugin update sees changes
```

`status` and `check` are gone. `lint` only prints a notice, so older projects whose own `check.ps1` calls it still pass. Before 0.12 the script was `harness.mjs` and its config `harness.json`: `scripts/harness.mjs` now just forwards to `cuppa.mjs`, and `cuppa.mjs` reads `harness.json` when there is no `cuppa.json`.

## Slash commands (`commands/`)

Each file in `commands/` is a slash command, `/cuppa:<file name>`, that hands its arguments to one skill or one `cuppa.mjs` command. `/cuppa:ask` routes anything to the right one and `/cuppa:help` lists them; both carry a fixed list of every command, and `tests/commands.test.mjs` fails if a command is missing from either, names a skill or plugin that doesn't exist, or runs a `cuppa.mjs` command that doesn't exist. A command never takes a skill's name, so `/cuppa:<skill>` keeps working. To add one: add the file, add it to `ask.md` and `help.md`, and add it to the README table.

## Setting up projects

1. Install the plugin (below). For anything in the right column of the table below, also clone this repo and set `CUPPA_HOME`.
2. New project: `<h> init <dir> --id <id> --stack <a[,b]>` (`skills/stacks/references/new-project.md`, which also covers moving an older project).
3. Only for projects that take shared code: copy `cuppa.example.json` to `cuppa.json` (git-ignored, holds this machine's paths) and list each one: its root, and which modules it takes (`modules`: a module name and one folder per file type; single files can still go under `shared`). Leftover `ui`, `check` or `kit` fields are ignored.
4. `<h> sync` lists what differs, `sync --write` copies. Snippets that live inside a project's own file go under `regions`, between `<!-- cuppa:NAME:start -->` and `<!-- cuppa:NAME:end -->`.

| Needs only the install | Needs the clone and `CUPPA_HOME` |
|---|---|
| `cuppa-ui` (routing, palettes) | `init`, `sync`, `modules` |
| `stacks` and `playbook` reading | `shared` modules (they are copied from the clone) |
| | writing learnings (`learn`, `release`) |
| | the project list (`register`, `projects`) |

If a user asks for something in the right column and `CUPPA_HOME` is unset, give them the steps from the README's Install section and wait. Do not guess a path or clone for them.

## Installing and updating

`install.ps1` (Windows) and `install.sh` (macOS, Linux, WSL) add the `cuppa` marketplace from GitHub, then install or update `cuppa@cuppa` and the outside plugins listed in `.claude-plugin/marketplace.json`: `impeccable`, `emil`, `interfaces`, `mattpocock-skills` and `humanizer`. Those come from their upstream URLs and are never copied into this repo. A plugin already installed from another marketplace is skipped. Run the script again to update, then restart Claude Code. Only Claude Code is supported so far; both scripts have an agent switch for adding others.

| PowerShell / shell | Does |
|---|---|
| `-Scope` / `--scope` `user\|project\|local` | Where to install. Default `user`. |
| `-Repo` / `--repo` `owner/name` | Install from another GitHub repository. |
| `-Reset` / `--reset` | Replace a `cuppa` marketplace that points at a local folder with the GitHub one. Without it the script warns and updates that source. |
| `-NoExtras` / `--no-extras` | Install cuppa only, not the outside plugins. |

Piping with options: `& ([scriptblock]::Create((irm https://raw.githubusercontent.com/amogh-w/cuppa/main/install.ps1))) -Reset`, or `curl -fsSL https://raw.githubusercontent.com/amogh-w/cuppa/main/install.sh | sh -s -- --reset`.

To install by hand, run `/plugin marketplace add amogh-w/cuppa`, then `/plugin install cuppa@cuppa` and `<name>@cuppa` for each outside plugin. To try it without installing, run `claude --plugin-dir <cuppa repo>`.

To test the scripts without touching the real setup, set `CLAUDE_CONFIG_DIR` to a temp folder first. Keep `install.sh` LF-only and executable (`git add --chmod=+x install.sh`). The CLI clones the GitHub shorthand over SSH.

## Architecture notes

- Nothing in cuppa exits non-zero because a project differs from a master or breaks a convention. The stack guides suggest what to run before shipping, and each project owns its own scripts and CI.
- `cuppa.mjs` locates masters relative to itself, so it works from the repo or the plugin cache (except `learn` and `release`, which need a `.git`). CRLF is normalized before comparing, so line endings never count as a difference. `init` fills `{{id}}`, `{{name}}`, `{{cuppa}}` (this repo's folder) and `{{stacks}}` in `templates/`, then copies each stack's `files/`.
- A stack is a folder `skills/stacks/<name>/` with a `guide.md` (sections Setup, Worth running before you ship, Entries) and an optional `files/`. Adding one needs no code change. `learn --stack` writes under its `## Entries`.
- cuppa-ui stays a router: no rules, tokens or components get added to it. A new palette is a new folder under `skills/cuppa-ui/palettes/`.
- There is no UI kit (removed in 0.13, `docs/adr/0005-no-ui-kit.md`): components come from the design skills and colours from `skills/cuppa-ui/palettes/`. A leftover `kit` section in `cuppa.json` is ignored, and projects keep the kit files they already have.
- `projects.local.json` (git-ignored, beside `cuppa.json`) lists every project on this machine that uses cuppa: id, folder, stacks and the date it was added. `init` adds new projects and `register` adds older ones. Only local commands read it. `learn` refuses an entry that mentions a registered project's id, name, folder name or path (ids under 4 characters are skipped), so learnings reach git without saying where they came from.
- Rust files in a shared module are formatted with `skills/stacks/rust/files/rustfmt.toml` (width 120). Each phone remote app supplies only app-specific bits (`PAIRING_COOKIE`, `APP_NAME`, `PairHost`/`AdminHost` impls, tray icon, log folder). Protocol enums stay in each app.

## Shared modules (`shared/`)

Modules are copied into projects; they are not a crate. Each module is a folder `shared/<module>/` with a `module.json` (summary, stack, files, requires), and `<h> modules` lists them, so this file does not. A new module is a new folder. A project takes one under `modules` in `cuppa.json`, giving one folder per file type. Recipe: `skills/shared/references/new-module.md`.

## Learnings and how projects feed them back

A lesson about one stack goes in that stack's guide (`learn --stack`), and anything else goes in a playbook topic (`learn --topic`). Write each entry as a general fact with no project name, path or person in it; `learn` refuses one that names a project in `projects.local.json` or `cuppa.json`. Code that more than one app needs goes in `shared/`, and the guides point to it. Format: `skills/playbook/references/entry-template.md`; keep `skills/playbook/references/index.md` current.

The loop:

1. Write. A project's session runs `<h> learn ...` against this source repo (`scripts/playbook.mjs` writes the entry at the top of the guide's `## Entries` or the topic file, adds the index row for a new topic, refuses duplicate titles and unknown stacks, and refuses to run without a `.git`, so the plugin cache is never edited). A session that cannot reach the repo gives the user the entry text instead.
2. Release. `<h> release` bumps `version` in `.claude-plugin/plugin.json` (`--bump minor` or `major` for bigger or breaking changes). Without a bump Claude Code does not see a change.
3. Publish. Commit and push when the user asks; nothing here commits or pushes on its own.
4. Pull. `/plugin update cuppa@cuppa` in each place the plugin is installed.

`templates/CLAUDE.md` gives projects made with `init` this instruction.

## Guides

| To | Read |
|---|---|
| Route UI work to Impeccable, Emil or Jakub; palettes | `skills/cuppa-ui/SKILL.md` |
| Build with a stack, start a project, move an older one | `skills/stacks/SKILL.md`, `skills/stacks/references/new-project.md` |
| Write or change a project README | `skills/stacks/references/readme.md` |
| Use, change, add or sync shared code | `skills/shared/SKILL.md`, `skills/shared/references/new-module.md` |
| Understand what is shared and why | `skills/shared/references/architecture.md` |
| Look up or record learnings | `skills/playbook/SKILL.md`, `skills/playbook/references/index.md` |
| Terms and past decisions | `GLOSSARY.md`, `docs/adr/` |
| Install the plugin, the clone and the outside plugins (for people) | `docs/install.md` |
| How cuppa-ui routes (for people) | `docs/cuppa-ui.md` |

## Workflow rules

- While iterating, run only the touched tests (`node --test shared/<name>/<name>.test.mjs`); run all of this repo's tests before committing a change to the plugin.
- After changing shared code, run `sync --write`.
- After changing the plugin: `release`, then commit and push when asked, then `/plugin update cuppa@cuppa`.
- Run prose in docs, skills, READMEs and templates through the `humanizer` skill (file mode: code, commands, paths and link targets stay as they are).
- `docs/overview.svg` (the README diagram) is hand-edited; update it when a skill or the learn loop changes. Check a changed SVG by rendering it (headless Chrome `--screenshot`) before committing.
- Commands work on Windows (PowerShell), macOS and Linux; write both forms when a path or env var differs. `cuppa.json` is yours and not in the repo.
