# Start a project, or move an older one

## Start a new project

1. Pick its stacks: `rust`, `python`, `web`, or several at once, such as `rust,web` for a server with a web page.
2. From the cuppa clone:

   ```sh
   node "$CUPPA_HOME/scripts/cuppa.mjs" init <project-dir> --id <id> --stack <a[,b]>
   ```
   ```powershell
   node "$env:CUPPA_HOME\scripts\cuppa.mjs" init <project-dir> --id <id> --stack <a[,b]>
   ```

   It writes `CLAUDE.md` (which points at the stack guides, the cuppa-ui router and the playbook), `README.md`, and each stack's starter files (`rustfmt.toml`, `pyproject.toml`). It overwrites a file only with `--force`. It adds no check scripts or CI; each stack's guide suggests what to run. It also adds the project to `projects.local.json` in the clone, a git-ignored list of where cuppa is used on this machine.
3. Fill in the first lines of `CLAUDE.md` and `README.md` to say what the project is. The README sections are listed in `readme.md` in this folder.
4. If it takes shared modules, add it to `cuppa.json` in the clone (`root`, `modules`) and run `cuppa.mjs sync --write`. For a phone-driven app, the playbook's `phone-remote-apps.md` lists the modules and how to wire them in.

## Move an older project

Projects started before cuppa 0.10 have a `CLAUDE.md` from the old Rust-only template, which points at `cuppa.mjs status`, `check` and the UI lint. Most also have a `scripts/check.ps1` and CI.

1. Add it to the local project list: `cuppa.mjs register <project-dir> --stack <a[,b]>` (the id defaults to the folder name).
2. Rewrite its `CLAUDE.md` from `templates/CLAUDE.md`, keeping its own sections (what it is, its shared files, its protocol and security notes). The `trim-project-docs` skill in audit mode finds what in the old docs is stale before you start.
3. Its `check.ps1` and CI belong to the project, so keep, change or delete them as the owner prefers. If `check.ps1` calls `cuppa.mjs lint`, delete that step, because `lint` only prints a notice now.
4. A leftover `ui`, `check` or `kit` field in its `cuppa.json` entry is ignored. A clone set up before 0.12 may still have `harness.json`; it keeps working, and renaming it to `cuppa.json` is enough to move it.
