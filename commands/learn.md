---
description: Record a lesson so future projects start from it
argument-hint: "<what you learned>"
---

Record this lesson: $ARGUMENTS

If no lesson was given, use the most useful non-obvious thing learned in this conversation. Write it as a general fact with no project names or paths (the `playbook` skill's entry rules). If it is about one stack (Rust, Python, web), run `learn --stack <stack> --title "<fact>" --detail "<text>"`; otherwise pick a playbook topic from `skills/playbook/references/index.md` and run `learn --topic "<topic>" ...` (a new topic also needs `--about`). If `learn` refuses because the entry names a project, reword it and try again. Show the user the entry that was written.

This runs `cuppa.mjs` from the user's cuppa clone: `node "$CUPPA_HOME/scripts/cuppa.mjs"` (PowerShell: `node "$env:CUPPA_HOME\scripts\cuppa.mjs"`). If `CUPPA_HOME` is not set, do not guess a path or clone; give the user step 2 of cuppa's `docs/install.md` and stop.
