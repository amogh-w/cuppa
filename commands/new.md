---
description: Start a new project from cuppa's stack guides
argument-hint: "<folder> <stacks, e.g. python or rust,web>"
---

Start a new project with: $ARGUMENTS

Work out the folder, an id (default: the folder name) and the stacks (`rust`, `python`, `web`, or several joined with commas). Ask if the stacks are unclear. Then run `init <folder> --id <id> --stack <stacks>`, which writes `CLAUDE.md`, `README.md` and the stacks' starter files and adds the project to the local project list. Afterwards read the `stacks` skill's guide for each stack and fill in the first lines of `CLAUDE.md` and `README.md` with the user.

This runs `cuppa.mjs` from the user's cuppa clone: `node "$CUPPA_HOME/scripts/cuppa.mjs"` (PowerShell: `node "$env:CUPPA_HOME\scripts\cuppa.mjs"`). If `CUPPA_HOME` is not set, do not guess a path or clone; give the user step 2 of cuppa's `docs/install.md` and stop.
