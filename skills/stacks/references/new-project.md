# Start a project, or move an older one

## Start a new project

1. Pick its stacks: `rust`, `python`, `web`, or several (`rust,web` for a server with a web page).
2. From the cuppa clone:

   ```sh
   node "$CUPPA_HOME/scripts/harness.mjs" init <project-dir> --id <id> --stack <a[,b]>
   ```
   ```powershell
   node "$env:CUPPA_HOME\scripts\harness.mjs" init <project-dir> --id <id> --stack <a[,b]>
   ```

   It writes `CLAUDE.md` (pointing at the stack guides, the cuppa-ui router and the playbook), `README.md`, and each stack's starter files (`rustfmt.toml`, `pyproject.toml`). It never overwrites a file without `--force`, and it adds no check scripts or CI: what to run is advice in each stack's guide.
3. Fill in the first lines of `CLAUDE.md` and `README.md` (what the project is). The README follows `readme.md` in this folder.
4. Only if it takes shared code (modules or the UI kit): add it to `harness.json` in the clone (`root`, `kit`, `modules`) and run `harness.mjs sync --write`. A phone-driven app: the playbook's `phone-remote-apps.md` has the module list and the wiring.

## Move an older project

Projects started before cuppa 0.10 have a `CLAUDE.md` written for the old Rust-only template, which points at `harness.mjs status`, `check` and the UI lint, and often a `scripts/check.ps1` and CI.

1. Rewrite its `CLAUDE.md` from `templates/CLAUDE.md`, keeping its own sections (what it is, its shared files, its protocol and security notes).
2. Its `check.ps1` and CI belong to the project: keep them, change them or delete them as the owner prefers. If `check.ps1` calls `harness.mjs lint`, delete that step; `lint` only prints a notice now.
3. A leftover `ui` or `check` field in its `harness.json` entry is ignored.
