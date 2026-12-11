<p align="center"><img src="docs/hero.svg?v=0.13.0" alt="cuppa: a guide for every stack, UI routing, shared code and a playbook" width="100%"></p>

<p align="center">
  <img alt="version" src="https://img.shields.io/badge/version-0.13.0-b4befe?style=flat-square&labelColor=1e1e2e">
  <img alt="Claude Code plugin" src="https://img.shields.io/badge/Claude%20Code-plugin-cba6f7?style=flat-square&labelColor=1e1e2e">
  <img alt="Rust, Python, web" src="https://img.shields.io/badge/stacks-Rust%20%C2%B7%20Python%20%C2%B7%20web-89b4fa?style=flat-square&labelColor=1e1e2e">
  <img alt="Catppuccin" src="https://img.shields.io/badge/Catppuccin-4%20flavors-a6e3a1?style=flat-square&labelColor=1e1e2e">
  <img alt="any project" src="https://img.shields.io/badge/works%20with-any%20project-fab387?style=flat-square&labelColor=1e1e2e">
</p>

A Claude Code plugin that guides Claude through building apps in any stack and keeps what you learn along the way. Think of it as a bus driver, not a ticket checker: it takes Claude to the right instructions and never fails your project.

|  | **cuppa-ui** | **stacks** | **shared** | **playbook** |
|---|---|---|---|---|
| **What** | A router that hands UI work to the right design skill, plus colour palettes (Catppuccin first) | How to build with Rust, Python or web front ends: setup, what is worth running, and what earlier projects learned | A growing library of modules (pairing, tray, sleep timer and more), one folder each, written once and copied in | What you have learned that holds whatever the stack, by topic, written back from every project |
| **Use it for** | Designing, reviewing, polishing or animating any UI; theming apps and tools | Starting a project or working in one; mixing stacks, like a Rust server with a web page | A feature a second app needs, so it is not written twice | Reverse engineering, security, Windows, or a problem you may have solved before |
| **Skill** | `cuppa:cuppa-ui` | `cuppa:stacks` | `cuppa:shared` | `cuppa:playbook` |

`cuppa-ui` holds no rules. It sends each request to one of three public design skills, trying Impeccable first, then Emil Kowalski's, then Jakub Krehel's ([how it picks](docs/cuppa-ui.md)). Those three, Matt Pocock's engineering skills and Humanizer (which cleans up the prose in every doc) install from the cuppa marketplace by link, and their code stays in their own repositories.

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

The install also adds Impeccable, Emil, Jakub's interfaces, Matt Pocock's skills and Humanizer; pass `--no-extras` (`-NoExtras` on Windows) to skip them. Restart Claude Code and ask for what you want, such as "start a Python CLI", "polish this screen" or "what did I learn about reverse engineering?". Claude picks the skill.

The install alone is enough for the cuppa-ui router, its palettes, the stack guides and reading the playbook. Starting projects from the templates, copying shared code into them and writing lessons back need a clone of the repo:

```sh
git clone https://github.com/amogh-w/cuppa
```

Then point the `CUPPA_HOME` environment variable at that folder. In PowerShell that is `[Environment]::SetEnvironmentVariable("CUPPA_HOME", "C:\path\to\cuppa", "User")`; in a shell, add `export CUPPA_HOME=~/cuppa` to your profile. If your projects take shared code, also copy `cuppa.example.json` to `cuppa.json` and list them there. Git ignores that file, so your project names and paths stay on your machine.

Run the install command again to update. [docs/install.md](docs/install.md) covers every option, the outside plugins, uninstalling and troubleshooting.

## Palettes

Catppuccin is the first palette, with four flavors and lavender as the default accent. A new palette is a new folder.

<p align="center"><img src="docs/palette.svg" alt="The Catppuccin flavors Latte, Frappe, Macchiato and Mocha, the accent colors, and the three surface layers" width="100%"></p>

## How the pieces fit

The repo holds the masters of the shared code, and projects that use it keep copies. `sync` lists what differs and `sync --write` copies the masters over, so always edit the master.

<p align="center"><img src="docs/architecture.svg" alt="The cuppa repo holds the masters: the stack starter files, the shared code and the cuppa.mjs script. init copies starter files into a new project, and sync --write copies the shared code into every project that takes it." width="100%"></p>

## Playbook

Learnings are written as general facts with no project names, so any project can use them. The list of projects that use cuppa stays on your machine in a git-ignored file, and `learn` refuses an entry that names one of them. A lesson about one stack goes in that stack's guide and everything else goes in a playbook topic. Claude reads them before similar work and writes back whatever surprised it.

<p align="center"><img src="docs/playbook.svg" alt="Bar chart of learnings per playbook topic and stack guide: 83 learnings across 12 topics and stacks, led by Windows with 14 and reverse engineering with 11" width="100%"></p>

A project never edits the installed plugin. It writes into the source repo, and an update carries the change to every other install.

<p align="center"><img src="docs/loop.svg" alt="The feedback loop: a project learns something, cuppa.mjs learn writes a stack guide or playbook entry in the source repo, cuppa.mjs release bumps the version, you push to the git remote, and plugin update brings it to every install and every other project, which feed the next lesson back." width="100%"></p>

## Using it

Ask Claude to start a project, sync shared code or add a lesson, and it runs the commands. They are all listed in [CLAUDE.md](CLAUDE.md).
