# cuppa guides, never checks

cuppa takes Claude to the right instructions for a project and stops there, like a bus driver rather than a ticket checker. It has no `check` or `status` command, `init` scaffolds no check script or CI, and nothing in cuppa fails a project. What to build and what to run lives in a guide per **Stack** (`rust`, `python`, `web`, combinable), and a project's own quality scripts and CI belong to that project. This follows ADR 0003, which removed the UI lint for the same reason.

## Considered Options

- **A cross-platform check script per project, run by `harness check`**: one consistent quality gate, but it is the enforcement the owner found to be too much, and it tied every project to one stack's toolchain.
- **A drift report that exits 1**: dropped. `sync` lists what it would update, and `sync --write` copies.
