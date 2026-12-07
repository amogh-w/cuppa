<p align="center"><img src="docs/hero.svg?v=0.6.2" alt="cuppa: one look, shared code and a playbook for every app" width="100%"></p>

<p align="center">
  <img alt="version" src="https://img.shields.io/badge/version-0.6.2-b4befe?style=flat-square&labelColor=1e1e2e">
  <img alt="Claude Code plugin" src="https://img.shields.io/badge/Claude%20Code-plugin-cba6f7?style=flat-square&labelColor=1e1e2e">
  <img alt="Tailwind v4" src="https://img.shields.io/badge/Tailwind-v4-89b4fa?style=flat-square&labelColor=1e1e2e">
  <img alt="Catppuccin" src="https://img.shields.io/badge/Catppuccin-4%20flavors-a6e3a1?style=flat-square&labelColor=1e1e2e">
  <img alt="any project" src="https://img.shields.io/badge/works%20with-any%20project-fab387?style=flat-square&labelColor=1e1e2e">
</p>

A Claude Code plugin for keeping any set of apps looking and behaving the same, and for keeping what you learn building them.

|  | **cuppa-ui** | **harness** | **playbook** |
|---|---|---|---|
| **What** | A native-style UI kit on Tailwind v4 and Catppuccin, offline, no CDN and no webfonts | Keeps your projects in step: one copy of the kit and of any shared code, synced and checked in each | What you have learned, by topic, written back from every project so the next one starts from it |
| **Use it for** | Any web app, dashboard or settings screen that should look consistent | Any group of projects that share a look or code | Starting a project, reverse engineering something, or a problem you may have solved before |
| **Skill** | `cuppa:cuppa-ui` | `cuppa:harness` | `cuppa:playbook` |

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

Run it again any time to update, then restart Claude Code. Options and the manual route are in [CLAUDE.md](CLAUDE.md#installing-and-updating).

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
