---
description: Bump cuppa's version so installs pick up changes
argument-hint: "[patch|minor|major]"
---

Run `release --bump <bump>`, using `$ARGUMENTS` as the bump (default `patch`). Then tell the user the next steps: commit and push when they choose, then `/plugin update cuppa@cuppa` on each machine. Do not commit or push unless the user asks.

This runs `cuppa.mjs` from the user's cuppa clone: `node "$CUPPA_HOME/scripts/cuppa.mjs"` (PowerShell: `node "$env:CUPPA_HOME\scripts\cuppa.mjs"`). If `CUPPA_HOME` is not set, do not guess a path or clone; give the user step 2 of cuppa's `docs/install.md` and stop.
