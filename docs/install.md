# Installing cuppa

cuppa is a Claude Code plugin with four skills: `cuppa-ui` (the UI kit), `shared` (shared code modules), `harness` (keeps projects in step) and `playbook` (learnings). How much you install depends on what you want.

| You want | Do |
| --- | --- |
| The UI kit in one project, and reading the playbook | [1. Install the plugin](#1-install-the-plugin) |
| Several projects kept in step, shared modules, writing to the playbook | 1, then [2. Clone the repo](#2-clone-the-repo-and-set-cuppa_home) and [3. List your projects](#3-list-your-projects) |
| Design review, polish and animation help | 1, then [4. Add the design skills](#4-add-the-design-skills-optional) |

## Before you start

- **Claude Code**, with `claude` on your PATH (`claude --version`). The installer supports only Claude Code for now.
- **Git**, with SSH access to GitHub: the CLI clones the marketplace over SSH.
- **Node** (a current LTS), for building a kit's CSS and running the harness. Not needed just to install.
- **Rust** only if you use the shared modules (they are Rust and JavaScript for axum apps with a phone web app).

## 1. Install the plugin

One command adds the `cuppa` marketplace from GitHub and installs `cuppa@cuppa`, or updates it if it is already there.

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

**Check it worked.** Run `/plugin` and look for `cuppa@cuppa`, or ask "which cuppa skills do you have?". You should see `cuppa:cuppa-ui`, `cuppa:shared`, `cuppa:harness` and `cuppa:playbook`.

## 2. Clone the repo and set CUPPA_HOME

The installed plugin is a read-only snapshot. The harness, the shared modules and playbook writing work from a clone:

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

## 3. List your projects

```sh
cd $CUPPA_HOME
cp harness.example.json harness.json
```

`harness.json` is git-ignored, so your paths stay on your machine. For each project, give:

- `root`: the project folder (absolute).
- `kit`: where the project keeps its copy of the kit (`dir`) and which kit files it uses (`files`).
- `modules`: shared modules it takes, one folder per file type, for example `"pairing": { "rs": "src", "js": "web" }`. `node scripts/harness.mjs modules` lists what exists.
- `check`: the project's quality script (usually `scripts/check.ps1`).
- `ui` (for the lint): the project's own sources, its `icons.txt`, its storage-key prefix, and the file that loads `theme.js`.

Then:

```sh
node scripts/harness.mjs status         # what differs between the masters and your projects
node scripts/harness.mjs sync --write   # copy the masters into the projects
node scripts/harness.mjs check          # each project's checks, then the plugin's tests
```

Or just ask Claude: "sync the projects", "check the projects".

A new project: `node scripts/harness.mjs init <dir> --id <id>` writes `check.ps1`, CI, `rustfmt.toml`, `CLAUDE.md` and `README.md` (never overwriting without `--force`), then add it to `harness.json`.

## 4. Add the design skills (optional)

cuppa-ui is deliberately small. Review, polish, animation craft and accessibility come from three public skill sets, which cuppa-ui calls and referees. Install the ones you want; cuppa never installs them for you because they run third-party code.

```
/plugin marketplace add pbakaus/impeccable
/plugin install impeccable@impeccable

/plugin marketplace add emilkowalski/skills
/plugin install emil@emilkowalski

/plugin marketplace add jakubkrehel/skills
/plugin install interfaces@interfaces
```

- Scope: install at **user scope** (the default in the `/plugin` menu) so they work in every project, which is how the owner uses them. To keep one out of projects that do not use cuppa-ui, install it at project scope instead (`claude plugin install <name> --scope project`).
- Impeccable: in each project run `/impeccable init`, then `/impeccable document`, so its `DESIGN.md` lists the kit's tokens. Leave its hooks off until you have run `npx impeccable detect src/` once by hand.
- Jakub's set includes `better-colors`: do not use it with cuppa (the kit's colours are Catppuccin on purpose).
- Check what you have with `/plugin list`; the full inventory of commands and skills is in `skills/cuppa-ui/references/skill-catalog.md`.

What each one is for, and who wins when they disagree: [cuppa-ui guide](cuppa-ui.md#the-design-skills).

## Updating

- **The plugin:** run the install command again, or `/plugin update cuppa@cuppa`, then restart Claude Code.
- **The clone:** `git pull` in `CUPPA_HOME`, then `node scripts/harness.mjs status` to see what your projects need, and `sync --write`.
- **Projects:** after a sync that changed the kit, rebuild each project's CSS (`npm run build`) and run `check`.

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
| Claude says the harness needs `CUPPA_HOME` | Do step 2, then open a new terminal. |
| Testing the installer without touching your setup | Set `CLAUDE_CONFIG_DIR` to an empty temp folder first. |
