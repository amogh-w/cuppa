---
description: Add an existing project to the local project list
argument-hint: "[folder] [stacks]"
---

Add a project to `projects.local.json` (git-ignored, stays on this machine): $ARGUMENTS

Default the folder to the current project's root and the id to the folder name. Ask for the stacks if they are not obvious from the files. Run `register <folder> --id <id> --stack <stacks>`. For an older project, also offer the "Move an older project" steps from the `stacks` skill.

This runs `cuppa.mjs` from the user's cuppa clone: `node "$CUPPA_HOME/scripts/cuppa.mjs"` (PowerShell: `node "$env:CUPPA_HOME\scripts\cuppa.mjs"`). If `CUPPA_HOME` is not set, do not guess a path or clone; give the user step 2 of cuppa's `docs/install.md` and stop.
