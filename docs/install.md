# Installing cuppa

cuppa is a Claude Code plugin with four main skills and three everyday tools. `cuppa-ui` sends UI work to the design skills and holds the colour palettes, `stacks` explains how to build with Rust, Python or web, `shared` holds the shared code modules and syncs them, and `playbook` keeps learnings that apply to any stack. `commit-style`, `trim-project-docs` and `md-to-pdf` write commits in your style, trim project docs, and turn Markdown into PDF reports. None of them ever fails a project. How much you install depends on what you want:

| You want | Do |
| --- | --- |
| The router and palettes, the stack guides, the design skills, reading the playbook | [1. Install the plugin](#1-install-the-plugin) |
| Starting projects from the templates, writing learnings back | 1, then [2. Clone the repo](#2-clone-the-repo-and-set-cuppa_home) |
| Shared code copied into your projects | 1, 2, then [3. List the projects that take shared code](#3-list-the-projects-that-take-shared-code) |
| To know what the outside plugins do and how to manage them | [4. The outside plugins](#4-the-outside-plugins) |

## Before you start

- Claude Code, with `claude` on your PATH (`claude --version`). The installer supports only Claude Code for now.
- Git with SSH access to GitHub, because the CLI clones the marketplace over SSH.
- Node (a current LTS) to run `cuppa.mjs`. You don't need it just to install.
- Whatever your projects use (Rust, Python, Node). The stack guides explain how to set each one up.

## 1. Install the plugin

One command adds the `cuppa` marketplace from GitHub and installs `cuppa@cuppa` and the outside plugins it lists (Impeccable, Emil, Jakub's interfaces, Matt Pocock's skills and Humanizer). If they are already installed, it updates them.

```powershell
# Windows (PowerShell)
irm https://raw.githubusercontent.com/amogh-w/cuppa/main/install.ps1 | iex
```

```sh
# macOS, Linux, WSL
curl -fsSL https://raw.githubusercontent.com/amogh-w/cuppa/main/install.sh | sh
```

Restart Claude Code afterwards.

### Options

| PowerShell | Shell | Does |
| --- | --- | --- |
| `-Scope user\|project\|local` | `--scope user\|project\|local` | Where to install. `user` (default) covers every project; `project` writes to the project's `.claude/settings.json`, so collaborators get it too; `local` covers this project, for you only. |
| `-Repo owner/name` | `--repo owner/name` | Install from a fork or another repository. |
| `-Reset` | `--reset` | Replace a `cuppa` marketplace that points at a local folder (left over from development, say) with the GitHub one. Without this flag the script warns and updates whatever source is there. |
| `-NoExtras` | `--no-extras` | Install cuppa only, without the outside plugins. |

To pass options when piping:

```powershell
& ([scriptblock]::Create((irm https://raw.githubusercontent.com/amogh-w/cuppa/main/install.ps1))) -Scope project
```

```sh
curl -fsSL https://raw.githubusercontent.com/amogh-w/cuppa/main/install.sh | sh -s -- --scope project
```

To install by hand, run these inside Claude Code:

```
/plugin marketplace add amogh-w/cuppa
/plugin install cuppa@cuppa
```

To try a clone or work on the plugin without installing it, run `claude --plugin-dir <path to the clone>`.

To check it worked, run `/plugin` and look for `cuppa@cuppa`, or ask "which cuppa skills do you have?". You should see `cuppa:cuppa-ui`, `cuppa:stacks`, `cuppa:shared`, `cuppa:playbook`, `cuppa:commit-style`, `cuppa:trim-project-docs` and `cuppa:md-to-pdf`.

## 2. Clone the repo and set CUPPA_HOME

The installed plugin is a read-only snapshot. Starting projects, copying shared code and writing learnings all run from a clone:

```sh
git clone https://github.com/amogh-w/cuppa
```

Then tell every session where it is:

```powershell
# Windows: user environment variable (open a new terminal afterwards)
[Environment]::SetEnvironmentVariable("CUPPA_HOME", "C:\path\to\cuppa", "User")
```

```sh
# macOS, Linux, WSL: add to ~/.bashrc, ~/.zshrc or similar
export CUPPA_HOME=~/cuppa
```

If `CUPPA_HOME` is missing, Claude asks you to do this step instead of guessing a path.

The clone also keeps `projects.local.json`, a list of the projects on this machine that use cuppa. `init` adds new projects to it, `node scripts/cuppa.mjs register <dir>` adds older ones, and `node scripts/cuppa.mjs projects` prints it. Git ignores the file, so the names and paths stay on your machine. The learnings those projects write back are checked against it and refused if they name a project.

## 3. List the projects that take shared code

Skip this unless a project uses shared modules.

```sh
cd "$CUPPA_HOME" && cp cuppa.example.json cuppa.json
```
```powershell
cd $env:CUPPA_HOME; Copy-Item cuppa.example.json cuppa.json
```

Git ignores `cuppa.json`, so your paths stay on your machine. For each project, give:

- `root`: the project folder (absolute).
- `modules`: the shared modules it takes, with one folder per file type, for example `"pairing": { "rs": "src", "js": "web" }`. `node scripts/cuppa.mjs modules` lists the modules and the stacks each one is for.

Then:

```sh
node scripts/cuppa.mjs sync           # what differs between the masters and your projects (a report, never a failure)
node scripts/cuppa.mjs sync --write   # copy the masters into the projects
```

You can also ask Claude to "sync the projects".

To start a new project in any stack, run `node scripts/cuppa.mjs init <dir> --id <id> --stack python` (or `rust`, `web`, or a mix such as `rust,web`). It writes `CLAUDE.md`, `README.md` and the stack's starter files, and overwrites nothing unless you pass `--force`. It adds no check scripts or CI; the stack guides suggest what to run.

## 4. The outside plugins

cuppa-ui only routes: three public skill sets do the design work. They are listed in the `cuppa` marketplace by their GitHub URL, together with Matt Pocock's engineering skills (TDD, code review, grilling, spec and ticket flows) and Humanizer, which rewrites AI-sounding prose and is used on every doc. They install from the marketplace, but their code stays in their own repositories. The install script installs all five; pass `--no-extras` (`-NoExtras` on Windows) to skip them. To install them by hand:

```
/plugin install impeccable@cuppa
/plugin install emil@cuppa
/plugin install interfaces@cuppa
/plugin install mattpocock-skills@cuppa
/plugin install humanizer@cuppa
```

Remove one with `/plugin uninstall <name>@cuppa`. If one is already installed from its own marketplace, the script leaves it alone.

- Install them at user scope (the default in the `/plugin` menu) so they work in every project, which is how the owner uses them. To keep one out of projects that do not use cuppa-ui, install it at project scope instead (`claude plugin install <name> --scope project`).
- Impeccable's design-detector hooks run at session start, after every Edit or Write, and once more at Stop, from the moment it is installed. In each project, run `/impeccable init` and then `/impeccable document`, so that its `DESIGN.md` holds the project's palette and the detector judges against it. cuppa-ui suggests this the first time it sends work to Impeccable.
- Jakub's `better-colors` is used only to create or check a palette.
- `/plugin list` shows what you have.

The [cuppa-ui guide](cuppa-ui.md#who-gets-the-job) explains which skill gets which job.

## Updating

- The plugin: run the install command again, or `/plugin update cuppa@cuppa`, then restart Claude Code.
- The clone: `git pull` in `CUPPA_HOME`, then `node scripts/cuppa.mjs sync` to see what your projects need, and `sync --write`.
- Projects started before 0.10: follow "Move an older project" in `skills/stacks/references/new-project.md`.

Claude Code notices a new plugin version only when `version` in `.claude-plugin/plugin.json` changes. If you change the plugin yourself, run `node scripts/cuppa.mjs release` before pushing.

## Uninstalling

```
/plugin uninstall cuppa@cuppa
/plugin marketplace remove cuppa
```

Projects keep their copies of the modules. They are plain files and keep working. Remove `CUPPA_HOME` and the clone if you no longer need them.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| `the 'claude' command was not found` | Install Claude Code, open a new terminal, run the script again. |
| The marketplace clone fails | The CLI uses SSH for GitHub, so check `ssh -T git@github.com`. |
| "warning: marketplace cuppa points at a local folder" | Run again with `-Reset` / `--reset`. |
| An update does not show | Restart Claude Code. If you changed the plugin, bump the version (`cuppa.mjs release`). |
| Claude says it needs `CUPPA_HOME` | Do step 2, then open a new terminal. |
| An older project's `check.ps1` mentions `harness.mjs lint` | Delete that step; `lint` only prints a notice now. |
| Your clone has `harness.json` from before 0.12 | It still works. Rename it to `cuppa.json` when convenient. |
| A project's `cuppa.json` entry has a `kit` section | It is ignored since 0.13 (there is no UI kit). The project keeps its kit files. |
| You want to test the installer without touching your setup | Set `CLAUDE_CONFIG_DIR` to an empty temp folder first. |
