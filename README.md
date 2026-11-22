<p align="center"><img src="docs/hero.svg" alt="cuppa: one look and shared code for every app" width="100%"></p>

<p align="center">
  <img alt="version" src="https://img.shields.io/badge/version-0.6.0-b4befe?style=flat-square&labelColor=1e1e2e">
  <img alt="Claude Code plugin" src="https://img.shields.io/badge/Claude%20Code-plugin-cba6f7?style=flat-square&labelColor=1e1e2e">
  <img alt="Tailwind v4" src="https://img.shields.io/badge/Tailwind-v4-89b4fa?style=flat-square&labelColor=1e1e2e">
  <img alt="Catppuccin" src="https://img.shields.io/badge/Catppuccin-4%20flavors-a6e3a1?style=flat-square&labelColor=1e1e2e">
  <img alt="any project" src="https://img.shields.io/badge/works%20with-any%20project-fab387?style=flat-square&labelColor=1e1e2e">
</p>

A Claude Code plugin for keeping any set of apps looking and behaving the same, and for keeping what you learn building them. It has three parts, and none is tied to one kind of project:

|  | **cuppa-ui** | **harness** | **playbook** |
|---|---|---|---|
| **What** | A native-style UI kit on Tailwind v4 and Catppuccin, offline, no CDN and no webfonts | Tooling that keeps your projects in step: one copy of the kit and of any shared code, checked and synced into each | What you have learned, grouped by topic, written back from every project so the next one starts from it |
| **Gives you** | Buttons, rows, sheets, toasts, loaders, tab bars, an icon sprite, a theme switcher | `status`, `sync`, `lint`, `check`, `init`, `learn` and `release`, driven by one `harness.json` | Topic files for new apps, reverse engineering, security, Windows and Rust, local AI, data, web, themes and dev setup |
| **Use it for** | Any web app, dashboard, PWA or settings screen that should look consistent | Any group of projects that share a look or code, in any language | Starting a project, reverse engineering something, or hitting a problem you may have solved before |
| **Skill** | `cuppa:cuppa-ui` | `cuppa:harness` | `cuppa:playbook` |

## Install

One command installs it from GitHub, or updates it if it is already installed (Claude Code for now):

```powershell
# Windows (PowerShell)
irm https://raw.githubusercontent.com/amogh-w/cuppa/main/install.ps1 | iex
```

```sh
# macOS, Linux, WSL
curl -fsSL https://raw.githubusercontent.com/amogh-w/cuppa/main/install.sh | sh
```

Or from a clone: `.\install.ps1` or `./install.sh`. Run it again any time to update, then restart Claude Code. It adds the `cuppa` marketplace, installs `cuppa@cuppa`, and refreshes both on later runs.

| Option (PowerShell / shell) | Does |
|---|---|
| `-Scope` / `--scope` `user\|project\|local` | Where to install. Default `user`. |
| `-Repo` / `--repo` `owner/name` | Install from another GitHub repository. |
| `-Reset` / `--reset` | Replace a `cuppa` marketplace that points at a local folder with the GitHub one. |

To pass options when piping: `& ([scriptblock]::Create((irm https://raw.githubusercontent.com/amogh-w/cuppa/main/install.ps1))) -Reset` on Windows, or `curl -fsSL https://raw.githubusercontent.com/amogh-w/cuppa/main/install.sh | sh -s -- --reset` elsewhere.

The same thing by hand:

```
/plugin marketplace add amogh-w/cuppa
/plugin install cuppa@cuppa
```

Try it without installing: `claude --plugin-dir <path to this repo>`.

## Look

One palette, four flavors, one default accent. Layers go page, then card, then control, so a surface never reads inverted.

<p align="center"><img src="docs/palette.svg" alt="The Catppuccin flavors Latte, Frappe, Macchiato and Mocha, the accent colors, and the three surface layers" width="100%"></p>

The kit's theme is one file, `theme.js`. It stores `ui-flavor`, `ui-accent` and `ui-radius`, and no app writes a second switcher. Motion has one scale (150 ms, 200 ms, or 260 to 500 ms; transform and opacity only), set once in `references/motion.md`.

## How the pieces fit

<p align="center"><img src="docs/architecture.svg" alt="The cuppa repo holds the masters: the cuppa-ui kit, the shared code and the harness. sync --write copies the kit and the shared code into every project, and status reports any drift." width="100%"></p>

Masters live here. Projects hold copies, and `harness status` reports any drift. Edit the master, run `sync --write`, never the copy.

## Playbook

The `playbook` skill is where learnings live. Entries are general facts about a technique or platform, never about one project, so they help any project, old or new. Claude reads the index before similar work and writes back what turns out to be non-obvious.

<p align="center"><img src="docs/playbook.svg" alt="Bar chart of playbook entries per topic: 83 learnings across 10 topics, led by Windows and Rust with 14 and reverse engineering with 11" width="100%"></p>

### How a project talks back to the plugin

A project never edits the installed plugin, which is a snapshot. It writes into the plugin's source repo, and an update carries the change to every other install.

<p align="center"><img src="docs/loop.svg" alt="The feedback loop: a project learns something, harness learn writes a playbook entry in the source repo, harness release bumps the version, you push to the git remote, and plugin update brings it to every install and every other project, which feed the next lesson back." width="100%"></p>

1. In any project, Claude runs (with `CUPPA_HOME` set to the plugin's git checkout) `node <cuppa repo>\scripts\harness.mjs learn --topic "<topic>" --title "<fact>" --detail "<text>"`. The entry goes to the top of that topic file. A new topic also needs `--about`, and gets its own file and index row. It refuses duplicate titles and refuses to run from the plugin cache.
2. `harness release` bumps `version` in `.claude-plugin/plugin.json` (`--bump minor` or `major` for bigger changes). Without a bump, Claude Code does not see a change.
3. You run the tests, commit and push. Nothing here commits or pushes for you.
4. In each place the plugin is installed, run `/plugin update cuppa@cuppa`. To try a change first, use `claude --plugin-dir <cuppa repo>`.

Projects made with `harness init` get this instruction in their `CLAUDE.md`. A session that cannot reach the source repo (another machine, a cloud session) gives you the entry text to add instead.

The chart is generated from the topic files: `node scripts/playbook-chart.mjs`.

## Set it up for your projects

1. Install the plugin (above) and clone this repo somewhere, since the commands run from it.
2. Copy `harness.example.json` to `harness.json` (it is git-ignored) and list your projects: where each one lives, where it keeps its copy of the kit, and which shared files it takes.
3. Run `node scripts/harness.mjs status`. It shows which projects have drifted from the masters, and `sync --write` repairs them.
4. Optional: add a `ui` section to a project and run `lint` to enforce the cuppa-ui rules in its own code.

Only want the kit? Skip the harness: the `cuppa-ui` skill works on its own in any project.

## Commands

`<h>` is `node scripts/harness.mjs`.

| Command | What it does |
|---|---|
| `<h> status` | Reports drift between the masters and every project. Exit 1 if any. |
| `<h> sync --write` | Copies the kit and the shared code into each project. |
| `<h> lint [id]` | Checks a project's own UI against the cuppa-ui rules. Every finding fails. |
| `<h> check [id]` | Runs each project's `scripts\check.ps1` (fmt, clippy, tests), then this repo's tests. |
| `<h> init <dir> --id <id>` | Scaffolds `check.ps1`, CI, `rustfmt.toml`, `CLAUDE.md` and `README.md` for a new project. |
| `<h> learn --topic <t> --title "<fact>" --detail "<text>"` | Adds a playbook entry (`--found`, `--use` optional; `--about` for a new topic). Source repo only. |
| `<h> release [--bump patch\|minor\|major]` | Bumps the plugin version so `/plugin update` sees the change. |

## Shared code that ships with it

`shared/` holds ready-made modules for apps with a Rust (axum) server and a phone web app. Map the ones you want in `harness.json`; ignore the rest. Add your own the same way (see `skills/harness/references/new-shared-module.md`).

| Module | Where | Does |
|---|---|---|
| Pairing | `pairing.rs`, `pairroutes.rs`, `pair-client.js`, `pair-screen.html` | One offer, three ways in: a typed 6-digit code, a QR, a link. Per-phone keys, only hashes stored. |
| Dashboard | `admin.rs`, `admin.html`, `admin.js` | Loopback-only page: add, rename and remove devices, pause pairing. |
| Tray | `shell.rs`, `autostart.rs` | Open dashboard, Copy phone link, Start with Windows, Restart, Exit. One instance per port. |
| Sleep timer | `sleeptimer.rs` | Set, cancel, end of episode, pushed to every phone. |
| Network guard | `netguard.rs` | Host and Origin checks against DNS rebinding and cross-site requests. |
| Phone link | `remote-client.js` | Reconnect with backoff, silent-link detection. |
| Log | `applog.rs` | Rotating event log that never holds secrets. |

## The lint, in one list

`harness lint` fails on any of these in a project's own UI code:

- hex colors (only the `theme-color` meta may have one), CDN or external URLs, emoji glyphs
- icon names that are not in `icons.txt`
- durations, easings and animated properties off the motion scale
- radii and type sizes off the kit's scale
- surfaces used in the wrong layer
- `innerHTML` with anything but literals, `esc()`, `raw()` or `ico()`
- icon-only buttons without `aria-label`
- a second theme switcher, or storage keys without the app prefix

## Guides

| I want to | Read |
|---|---|
| Use or extend the UI kit | `skills/cuppa-ui/SKILL.md` |
| Sync, check or change shared code | `skills/harness/SKILL.md` |
| Look up or record what was learned | `skills/playbook/SKILL.md` and `skills/playbook/references/index.md` |
| Add a feature both apps need | `skills/harness/references/new-shared-module.md` |
| Write or change a README | `skills/harness/references/readme.md` |
| Start a new project in the family | `skills/harness/references/new-project.md` |
| Understand what is shared and why | `skills/harness/references/architecture.md` |

## Working on it

Edit in this folder, not in `~/.claude/plugins/cache`, which is a managed snapshot. After a change run `node scripts/harness.mjs sync --write`, then `node scripts/harness.mjs release` to bump `version`, commit and push, then `/plugin update cuppa@cuppa`.

```
node --test "tests/*.test.mjs" "shared/*.test.mjs"
```

`harness.json` is yours: it lists your projects and holds this machine's paths, so it is not in the repo. `harness.example.json` is the template.
