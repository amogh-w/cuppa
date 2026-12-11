---
description: List the projects on this machine that use cuppa
---

Run `projects` and show the list. It comes from `projects.local.json`, which never leaves this machine.

This runs `cuppa.mjs` from the user's cuppa clone: `node "$CUPPA_HOME/scripts/cuppa.mjs"` (PowerShell: `node "$env:CUPPA_HOME\scripts\cuppa.mjs"`). If `CUPPA_HOME` is not set, do not guess a path or clone; give the user step 2 of cuppa's `docs/install.md` and stop.
