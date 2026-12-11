# Installing cuppa

cuppa is a Claude Code plugin with four skills: `cuppa-ui` (routes UI work to the design skills, and holds palettes), `stacks` (how to build with Rust, Python or web), `shared` (shared code modules, including the UI kit, and syncing them) and `playbook` (learnings that hold whatever the stack). It guides; it never checks or fails a project. How much you install depends on what you want.

| You want | Do |
| --- | --- |
| The router and palettes, the stack guides, the design skills, reading the playbook | [1. Install the plugin](#1-install-the-plugin) |
| Starting projects from the templates, writing learnings back | 1, then [2. Clone the repo](#2-clone-the-repo-and-set-cuppa_home) |
| Shared code copied into your projects | 1, 2, then [3. List the projects that take shared code](#3-list-the-projects-that-take-shared-code) |
| What the design skills are and how to manage them | [4. The design skills](#4-the-design-skills) |

## Before you start

- **Claude Code**, with `claude` on your PATH (`claude --version`). The installer supports only Claude Code for now.
- **Git**, with SSH access to GitHub: the CLI clones the marketplace over SSH.
- **Node** (a current LTS), for `harness.mjs` (starting projects, syncing, writing learnings) and building the UI kit's CSS. Not needed just to install.
- Whatever your projects use (Rust, Python, Node); the stack guides say how to set each up.

## 1. Install the plugin

One command adds the `cuppa` marketplace from GitHub and installs `cuppa@cuppa` plus the outside plugins it lists (Impeccable, Emil, Jakub's interfaces, Matt Pocock's skills), or updates them if they are already there.

```powershell
# Windows (PowerShell)
irm https://raw.githubusercontent.com/amogh-w/cuppa/main/install.ps1 | iex
```

```sh
# macOS, Linux, WSL
curl -fsSL https://raw.githubusercontent.com/amogh-w/cuppa/main/install.sh | sh
```

Restart Claude Code afterwards.

**Options**

| PowerShell | Shell | Does |
| --- | --- | --- |
| `-Scope user\|project\|local` | `--scope user\|project\|local` | Where to install. `user` (default) is every project; `project` writes to the project's `.claude/settings.json`, so collaborators get it; `local` is this project, just for you. |
| `-Repo owner/name` | `--repo owner/name` | Install from a fork or another repository. |
| `-Reset` | `--reset` | You have a `cuppa` marketplace that points at a local folder (for example from development): replace it with the GitHub one. Without this the script warns and updates whatever source is there. |
| `-NoExtras` | `--no-extras` | Install cuppa only, not the outside plugins. |

To pass options when piping:

```powershell
& ([scriptblock]::Create((irm https://raw.githubusercontent.com/amogh-w/cuppa/main/install.ps1))) -Scope project
```

```sh
curl -fsSL https://raw.githubusercontent.com/amogh-w/cuppa/main/install.sh | sh -s -- --scope project
```

**By hand**, inside Claude Code:

```
/plugin marketplace add amogh-w/cuppa
/plugin install cuppa@cuppa
```

**Without installing** (to try a clone or work on the plugin): `claude --plugin-dir <path to the clone>`.

**Check it worked.** Run `/plugin` and look for `cuppa@cuppa`, or ask "which cuppa skills do you have?". You should see `cuppa:cuppa-ui`, `cuppa:stacks`, `cuppa:shared` and `cuppa:playbook`.

## 2. Clone the repo and set CUPPA_HOME

The installed plugin is a read-only snapshot. Starting projects, copying shared code and writing learnings work from a clone:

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

Without `CUPPA_HOME`, Claude does not guess a path: it tells you to do this step.

## 3. List the projects that take shared code

Skip this unless a project takes shared modules or the UI kit.

```sh
cd "$CUPPA_HOME" && cp harness.example.json harness.json
```
```powershell
cd $env:CUPPA_HOME; Copy-Item harness.example.json harness.json
```

`harness.json` is git-ignored, so your paths stay on your machine. For each project, give:

- `root`: the project folder (absolute).
- `kit`: where the project keeps its copy of the UI kit (`dir`) and which kit files it uses (`files`), if it uses the kit.
- `modules`: shared modules it takes, one folder per file type, for example `"pairing": { "rs": "src", "js": "web" }`. `node scripts/harness.mjs modules` lists what exists and which stacks each is for.

Then:

```sh
node scripts/harness.mjs sync           # what differs between the masters and your projects (a report, never a failure)
node scripts/harness.mjs sync --write   # copy the masters into the projects
```

Or just ask Claude: "sync the projects".

**A new project** (any stack): `node scripts/harness.mjs init <dir> --id <id> --stack python` (or `rust`, `web`, or a mix such as `rust,web`) writes `CLAUDE.md`, `README.md` and the stack's starter files, never overwriting without `--force`. It adds no check scripts or CI; the stack guides say what is worth running.

## 4. The design skills

cuppa-ui is a router: the work is done by three public skill sets it hands requests to. They, and Matt Pocock's engineering skills (TDD, code review, grilling, spec and ticket flows), are listed in the `cuppa` marketplace by their upstream GitHub URL, so they install from it while their code stays upstream (nothing is copied into this repo). The install script installs all four; pass `--no-extras` (`-NoExtras` on Windows) to skip them. By hand:

```
/plugin install impeccable@cuppa
/plugin install emil@cuppa
/plugin install interfaces@cuppa
/plugin install mattpocock-skills@cuppa
```

Remove one with `/plugin uninstall <name>@cuppa`. If one is already installed from its own marketplace, the script leaves it alone.

- Scope: install at **user scope** (the default in the `/plugin` menu) so they work in every project, which is how the owner uses them. To keep one out of projects that do not use cuppa-ui, install it at project scope instead (`claude plugin install <name> --scope project`).
- Impeccable: its design-detector hooks (session start, after every Edit or Write, and a deep pass at Stop) are on as soon as it is installed. In each project run `/impeccable init`, then `/impeccable document`, so its `DESIGN.md` holds the project's palette and the detector judges against it. cuppa-ui suggests this the first time it routes to Impeccable.
- Jakub's `better-colors` is used only to create or check a palette.
- Check what you have with `/plugin list`.

Which one gets which job: [cuppa-ui guide](cuppa-ui.md#who-gets-the-job).

## Updating

- **The plugin:** run the install command again, or `/plugin update cuppa@cuppa`, then restart Claude Code.
- **The clone:** `git pull` in `CUPPA_HOME`, then `node scripts/harness.mjs sync` to see what your projects need, and `sync --write`.
- **Projects:** after a sync that changed the kit, rebuild each project's CSS (`npm run build`).
- **Projects started before 0.10:** see "Move an older project" in `skills/stacks/references/new-project.md`.

Claude Code notices a new plugin version only when `version` in `.claude-plugin/plugin.json` changes; if you change the plugin yourself, run `node scripts/harness.mjs release` before pushing.

## Uninstalling

```
/plugin uninstall cuppa@cuppa
/plugin marketplace remove cuppa
```

Projects keep their copies of the kit and the modules; they are plain files and keep working. Remove `CUPPA_HOME` and the clone if you no longer need them.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| `the 'claude' command was not found` | Install Claude Code, open a new terminal, run the script again. |
| The marketplace clone fails | The CLI uses SSH for GitHub: check `ssh -T git@github.com`. |
| "warning: marketplace cuppa points at a local folder" | Run again with `-Reset` / `--reset`. |
| An update does not show | Restart Claude Code. If you changed the plugin, bump the version (`harness.mjs release`). |
| Claude says it needs `CUPPA_HOME` | Do step 2, then open a new terminal. |
| An older project's `check.ps1` mentions `harness.mjs lint` | Delete that step; `lint` only prints a notice now. |
| Testing the installer without touching your setup | Set `CLAUDE_CONFIG_DIR` to an empty temp folder first. |
