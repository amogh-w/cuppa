<p align="center"><img src="docs/hero.svg?v=0.8.0" alt="cuppa: one look, shared code and a playbook for every app" width="100%"></p>

<p align="center">
  <img alt="version" src="https://img.shields.io/badge/version-0.8.0-b4befe?style=flat-square&labelColor=1e1e2e">
  <img alt="Claude Code plugin" src="https://img.shields.io/badge/Claude%20Code-plugin-cba6f7?style=flat-square&labelColor=1e1e2e">
  <img alt="Tailwind v4" src="https://img.shields.io/badge/Tailwind-v4-89b4fa?style=flat-square&labelColor=1e1e2e">
  <img alt="Catppuccin" src="https://img.shields.io/badge/Catppuccin-4%20flavors-a6e3a1?style=flat-square&labelColor=1e1e2e">
  <img alt="any project" src="https://img.shields.io/badge/works%20with-any%20project-fab387?style=flat-square&labelColor=1e1e2e">
</p>

A Claude Code plugin for keeping any set of apps looking and behaving the same, and for keeping what you learn building them.

|  | **cuppa-ui** | **shared** | **harness** | **playbook** |
|---|---|---|---|---|
| **What** | A native-style UI kit on Tailwind v4 and Catppuccin, offline, no CDN and no webfonts | A growing library of modules (pairing, tray, sleep timer and more), one folder each, written once | Keeps your projects in step: copies the kit and the modules into each, reports drift, runs the checks | What you have learned, by topic, written back from every project so the next one starts from it |
| **Use it for** | Any web app, dashboard or settings screen that should look consistent | A feature a second app needs, so it is not written twice | Any group of projects that share a look or code | Starting a project, reverse engineering something, or a problem you may have solved before |
| **Skill** | `cuppa:cuppa-ui` | `cuppa:shared` | `cuppa:harness` | `cuppa:playbook` |

The kit stays small on purpose: tokens, base components and a theme switcher. The heavy lifting (critique, polish, animation, accessibility) is done by three public design skills, **Impeccable**, **Emil Kowalski's** and **Jakub Krehel's**, which `cuppa-ui` calls and referees; the kit's tokens outrank all of them (or, in a project that opts into colour-only mode, only its colours do). You install them yourself, at user scope. Everything they offer is listed in [skill-catalog.md](skills/cuppa-ui/references/skill-catalog.md). How to work with it: [docs/cuppa-ui.md](docs/cuppa-ui.md).

## Install

One command installs it from GitHub, or updates it if it is already installed. Claude Code for now.

```powershell
# Windows (PowerShell)
irm https://raw.githubusercontent.com/amogh-w/cuppa/main/install.ps1 | iex
```

```sh
# macOS, Linux, WSL
curl -fsSL https://raw.githubusercontent.com/amogh-w/cuppa/main/install.sh | sh
```

Restart Claude Code, then ask for what you want. Claude picks the right skill on its own: "start a new app with the cuppa look", "what did I learn about reverse engineering?", "add pairing to this project".

**What the install alone gives you.** The UI kit and the playbook (reading) work straight away. To keep several projects in step, add shared modules, or write lessons back, clone the repo once and tell Claude where it is:

```sh
git clone https://github.com/amogh-w/cuppa
```

Set the `CUPPA_HOME` environment variable to that folder (PowerShell: `[Environment]::SetEnvironmentVariable("CUPPA_HOME", "C:\path\to\cuppa", "User")`; shell: `export CUPPA_HOME=~/cuppa` in your profile), then copy `harness.example.json` to `harness.json` and list your projects. The file is git-ignored, so your project names and paths stay on your machine.

Run the install command again any time to update. Every option, the design skills, updating, uninstalling and troubleshooting: [docs/install.md](docs/install.md).

## Look

One palette, four flavors, one default accent. Layers go page, then card, then control, so a surface never reads inverted.

<p align="center"><img src="docs/palette.svg" alt="The Catppuccin flavors Latte, Frappe, Macchiato and Mocha, the accent colors, and the three surface layers" width="100%"></p>

## How the pieces fit

The repo holds the masters. Projects hold copies, and the harness reports any drift. Edit the master, sync, never the copy.

<p align="center"><img src="docs/architecture.svg" alt="The cuppa repo holds the masters: the cuppa-ui kit, the shared code and the harness. sync --write copies the kit and the shared code into every project, and status reports any drift." width="100%"></p>

## Playbook

Learnings are general facts about a technique or platform, never about one project, so they help any project, old or new. Claude reads the index before similar work and writes back what turns out to be non-obvious.

<p align="center"><img src="docs/playbook.svg" alt="Bar chart of playbook entries per topic: 83 learnings across 10 topics, led by Windows and Rust with 14 and reverse engineering with 11" width="100%"></p>

A project never edits the installed plugin. It writes into the source repo, and an update carries the change to every other install.

<p align="center"><img src="docs/loop.svg" alt="The feedback loop: a project learns something, harness learn writes a playbook entry in the source repo, harness release bumps the version, you push to the git remote, and plugin update brings it to every install and every other project, which feed the next lesson back." width="100%"></p>

## Using it

Claude runs all of it: ask it to sync the projects, check them, start a new one, or add a lesson to the playbook. Every command, rule and workflow is in [CLAUDE.md](CLAUDE.md).
