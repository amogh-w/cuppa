# cuppa

A Claude Code plugin that guides Claude through building apps in any stack and keeps what you learn along the way. You ask for something in plain words; cuppa sends UI work to the right design skill, points Claude at the guide for your stack, copies in code another app already has, and records what you learned so the next project starts from it. It never checks or fails your project: think of it as a bus driver, not a ticket checker.

<p align="center"><img src="docs/overview.svg" alt="How cuppa works: you ask Claude Code for something, and one of cuppa's main skills takes it. cuppa-ui hands UI work to Impeccable, then Emil, then Jakub, and holds the Catppuccin palette. stacks has the Rust, Python and web guides and starts projects. shared copies modules such as pairing, tray and the dashboard into projects. playbook holds learnings that apply to any stack. Lessons from your projects come back without project names." width="100%"></p>

## Slash commands

Type `/cuppa:ask <anything>` if you don't remember which one you need; it picks for you. Every skill also works by its full name, such as `/cuppa:commit-style`.

| | Command | Does |
| --- | --- | --- |
| Ask anything | `/cuppa:ask <anything>` | Say what you want; cuppa picks the right command or skill |
|  | `/cuppa:help` | List every cuppa command with an example |
| Projects | `/cuppa:new <folder> <stacks, e.g. python or rust,web>` | Start a new project from cuppa's stack guides |
|  | `/cuppa:register [folder] [stacks]` | Add an existing project to the local project list |
|  | `/cuppa:projects` | List the projects on this machine that use cuppa |
| Shared code | `/cuppa:sync [--write]` | Show what shared code differs in your projects, or copy it in |
|  | `/cuppa:modules` | List the shared modules, their stacks and which projects use them |
| Learnings | `/cuppa:learn <what you learned>` | Record a lesson so future projects start from it |
|  | `/cuppa:recall <topic or problem>` | Check what you already learned about something |
|  | `/cuppa:release [patch\|minor\|major]` | Bump cuppa's version so installs pick up changes |
| UI | `/cuppa:ui <what you want done to the UI>` | Any UI work, routed to Impeccable, Emil or Jakub |
|  | `/cuppa:polish [screen, page or component]` | Critique and polish a screen with Impeccable |
|  | `/cuppa:animate <what should move>` | Build or fix an animation with Emil's skills |
|  | `/cuppa:a11y [screen, page or component]` | Check and fix accessibility with Jakub's skills |
|  | `/cuppa:theme <app or tool> [flavor]` | Theme an app, terminal, editor, chart or doc with Catppuccin |
| Docs and writing | `/cuppa:audit-docs [folder]` | Check every doc in this repo for stale claims |
|  | `/cuppa:trim-docs [folder]` | Trim CLAUDE.md and other agent docs down to what matters |
|  | `/cuppa:humanize <file>` | Rewrite AI-sounding prose in a file |
|  | `/cuppa:pdf <file.md> [-o out.pdf]` | Turn a Markdown file into a styled PDF report |
| Git | `/cuppa:commit [push]` | Commit in your style (and push if you say so) |
| Engineering | `/cuppa:grill <plan or idea>` | Stress-test a plan with questions, writing a glossary and decisions as you go |
|  | `/cuppa:tdd <feature or bug>` | Build a feature or fix a bug test-first |
|  | `/cuppa:review [since]` | Review changes since a commit, branch or tag |
|  | `/cuppa:debug <symptom>` | Diagnose a hard bug or slowdown |

## Examples

Say these in Claude Code; it picks the skill. Commands in the right column are what runs underneath, from your cuppa clone (`node scripts/cuppa.mjs …`).

### Design and UI (`cuppa-ui`)

| You say | What happens |
| --- | --- |
| "Polish this settings screen" | Impeccable critiques and polishes it |
| "Animate the sheet when it opens" | Emil's `animate` |
| "Make dragging this card feel native on a phone" | Emil's `gestures` / `mobile-native` |
| "The list jumps while it loads" | Emil's `fix-layout-shift` |
| "Check keyboard focus and screen reader labels on this form" | Jakub's `better-accessibility` |
| "Does this page hold up from phone to desktop?" | Jakub's `viewport-audit` |
| "Review this branch's UI changes" | Jakub's `interface-review` |
| "Theme my terminal with Catppuccin Mocha" | The Catppuccin palette guide |
| "Build a new palette and check its contrast" | Jakub's `better-colors` |

### Starting and building (`stacks`)

| You say | What happens |
| --- | --- |
| "Start a Python CLI called notes" | `init ~/Projects/notes --id notes --stack python`: `CLAUDE.md`, `README.md`, `pyproject.toml` |
| "Start a Rust server with a phone page" | `init … --stack rust,web`, then the Rust and web guides |
| "What should I run before shipping this?" | The stack guide's list (for Rust: `cargo fmt --check`, `clippy`, `test`) |
| "Move this older project onto cuppa" | `register <dir>` and a fresh `CLAUDE.md` from the template |

### Shared code (`shared`)

| You say | What happens |
| --- | --- |
| "Add pairing and the tray to this project" | The modules go into `cuppa.json`, then `sync --write` copies them in |
| "Sync the projects" | `sync` lists what differs, `sync --write` copies the masters |
| "Which shared modules are there?" | `modules`: each one's stacks, files and users |
| "This sleep timer is in two apps now; make it a module" | The new-module recipe in the `shared` skill |

### Learnings (`playbook`)

| You say | What happens |
| --- | --- |
| "Have I solved this before?" | Claude reads the playbook topics and your stack's guide first |
| "What did I learn about reverse engineering?" | The reverse engineering topic |
| "Add this to the playbook" | `learn --topic …` or `learn --stack …`; refused if it names one of your projects |
| "Which projects use cuppa?" | `projects`: the list in `projects.local.json`, which stays on your machine |
| "Release the plugin" | `release` bumps the version so `/plugin update` picks it up |

### Everyday tools

| You say | What happens |
| --- | --- |
| "Commit this" or "split this into commits" | `commit-style`: short past-tense Title Case subjects, no body, no co-author lines |
| "My CLAUDE.md is too long" or "are my docs stale?" | `trim-project-docs` plans the cuts in plan mode, then trims or audits |
| "Make this report a PDF" | `md-to-pdf`: a styled A4 PDF with a clickable contents page and color emoji (fonts download once per machine) |

### Also installed with cuppa

| You say | What happens |
| --- | --- |
| "Humanize the README" | Humanizer rewrites AI-sounding prose and keeps code and facts as they are |
| "Grill me on this plan" | Matt Pocock's `grill-with-docs`, which writes a glossary and decision records as you go |
| "Build this with TDD" | Matt Pocock's `tdd` |

## Install

```powershell
irm https://raw.githubusercontent.com/amogh-w/cuppa/main/install.ps1 | iex      # Windows
```

```sh
curl -fsSL https://raw.githubusercontent.com/amogh-w/cuppa/main/install.sh | sh  # macOS, Linux, WSL
```

Or, inside Claude Code: `/plugin install cuppa --marketplace amogh-w/cuppa`. Restart Claude Code afterwards. Starting projects, syncing and writing learnings also need a clone with `CUPPA_HOME` pointing at it; [docs/install.md](docs/install.md) has the steps, every option and troubleshooting, and [CLAUDE.md](CLAUDE.md) lists every command.
