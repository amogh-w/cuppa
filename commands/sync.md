---
description: Show what shared code differs in your projects, or copy it in
argument-hint: "[--write]"
---

Run `sync $ARGUMENTS`. Without `--write` it only lists what differs; with `--write` it copies the masters into the projects in `cuppa.json`. Report the result in a short list. It never fails a project.

This runs `cuppa.mjs` from the user's cuppa clone: `node "$CUPPA_HOME/scripts/cuppa.mjs"` (PowerShell: `node "$env:CUPPA_HOME\scripts\cuppa.mjs"`). If `CUPPA_HOME` is not set, do not guess a path or clone; give the user step 2 of cuppa's `docs/install.md` and stop.
