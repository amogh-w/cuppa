<p align="center"><img src="docs/hero.svg?v=0.10.0" alt="cuppa: a guide for every stack, UI routing, shared code and a playbook" width="100%"></p>

<p align="center">
  <img alt="version" src="https://img.shields.io/badge/version-0.10.0-b4befe?style=flat-square&labelColor=1e1e2e">
  <img alt="Claude Code plugin" src="https://img.shields.io/badge/Claude%20Code-plugin-cba6f7?style=flat-square&labelColor=1e1e2e">
  <img alt="Rust, Python, web" src="https://img.shields.io/badge/stacks-Rust%20%C2%B7%20Python%20%C2%B7%20web-89b4fa?style=flat-square&labelColor=1e1e2e">
  <img alt="Catppuccin" src="https://img.shields.io/badge/Catppuccin-4%20flavors-a6e3a1?style=flat-square&labelColor=1e1e2e">
  <img alt="any project" src="https://img.shields.io/badge/works%20with-any%20project-fab387?style=flat-square&labelColor=1e1e2e">
</p>

A Claude Code plugin that guides Claude through building any app, in any stack, and keeps what you learn along the way. It is a bus driver, not a ticket checker: it takes Claude to the right instructions and never fails your project.

|  | **cuppa-ui** | **stacks** | **shared** | **playbook** |
|---|---|---|---|---|
| **What** | A router that hands UI work to the right design skill, plus colour palettes (Catppuccin first) | How to build with Rust, Python or web front ends: setup, what is worth running, and what earlier projects learned | A growing library of modules (pairing, tray, sleep timer, the UI kit and more), one folder each, written once and copied in | What you have learned that holds whatever the stack, by topic, written back from every project |
| **Use it for** | Designing, reviewing, polishing or animating any UI; theming apps and tools | Starting a project or working in one; mixing stacks, like a Rust server with a web page | A feature a second app needs, so it is not written twice | Reverse engineering, security, Windows, or a problem you may have solved before |
| **Skill** | `cuppa:cuppa-ui` | `cuppa:stacks` | `cuppa:shared` | `cuppa:playbook` |

`cuppa-ui` holds no rules. It routes each request to one of three public design skills, in priority order: **Impeccable**, then **Emil Kowalski's**, then **Jakub Krehel's**. Those three and Matt Pocock's engineering skills install from the cuppa marketplace by link; their code stays in their own repositories. How it routes: [docs/cuppa-ui.md](docs/cuppa-ui.md).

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

The install also adds Impeccable, Emil, Jakub's interfaces and Matt Pocock's skills (pass `--no-extras`, or `-NoExtras` on Windows, to skip them). Restart Claude Code, then ask for what you want. Claude picks the right skill on its own: "start a Python CLI", "polish this screen", "what did I learn about reverse engineering?", "add pairing to this project".

**What the install alone gives you.** The cuppa-ui router, its palettes, the stack guides and the playbook (reading) work straight away. To start projects from the templates, copy shared code into them, or write lessons back, clone the repo once and tell Claude where it is:

```sh
git clone https://github.com/amogh-w/cuppa
```

Set the `CUPPA_HOME` environment variable to that folder (PowerShell: `[Environment]::SetEnvironmentVariable("CUPPA_HOME", "C:\path\to\cuppa", "User")`; shell: `export CUPPA_HOME=~/cuppa` in your profile), and, only if your projects take shared code, copy `harness.example.json` to `harness.json` and list them. The file is git-ignored, so your project names and paths stay on your machine.

Run the install command again any time to update. Every option, the outside plugins, updating, uninstalling and troubleshooting: [docs/install.md](docs/install.md).

## Palettes

Catppuccin is the first palette: four flavors and one default accent. More palettes are added as folders.

<p align="center"><img src="docs/palette.svg" alt="The Catppuccin flavors Latte, Frappe, Macchiato and Mocha, the accent colors, and the three surface layers" width="100%"></p>

## How the pieces fit

The repo holds the masters of the shared code. Projects that take some hold copies; `sync` lists what differs and `sync --write` copies. Edit the master, never the copy.

<p align="center"><img src="docs/architecture.svg" alt="The cuppa repo holds the masters: the UI kit, the shared code and the harness. sync --write copies the kit and the shared code into every project that takes them." width="100%"></p>

## Playbook

Learnings are general facts, never about one project, so they help any project, old or new. A lesson about one stack goes in that stack's guide; anything else goes in a playbook topic. Claude reads them before similar work and writes back what turns out to be non-obvious.

<p align="center"><img src="docs/playbook.svg" alt="Bar chart of learnings per playbook topic and stack guide: 83 learnings across 12 topics and stacks, led by Windows with 14 and reverse engineering with 11" width="100%"></p>

A project never edits the installed plugin. It writes into the source repo, and an update carries the change to every other install.

<p align="center"><img src="docs/loop.svg" alt="The feedback loop: a project learns something, harness learn writes a playbook entry in the source repo, harness release bumps the version, you push to the git remote, and plugin update brings it to every install and every other project, which feed the next lesson back." width="100%"></p>

## Using it

Claude runs all of it: ask it to start a project, sync shared code, or add a lesson. Every command and workflow is in [CLAUDE.md](CLAUDE.md).
