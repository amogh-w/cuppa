# {{name}}

Built with: {{stacks}}. Fill in what this project does and how it is laid out.

## How to work here

- Before writing code, read the `cuppa:stacks` guide for each stack above. It says how to set up, build and ship with
  that stack, what is worth running before shipping, and what earlier projects learned.
- All UI, design and animation work starts with the `cuppa:cuppa-ui` skill. It routes each request to Impeccable,
  Emil Kowalski's or Jakub Krehel's skills, in that priority order, and points theme and colour work at its palettes.
- Before similar work, check the `cuppa:playbook` topics (security, reverse engineering, Windows, phone remote apps…).
- Commit only when asked.

## Shared code (if this project takes any)

Files copied from `{{cuppa}}` (shared modules, the UI kit) are masters kept there. Change the master, then run
`node {{cuppa}}/scripts/harness.mjs sync --write`. List them here once the project takes some.

## Learnings go back to the plugin

When something non-obvious is learned here (a quirk, a failed approach and why, a method that worked), record it as a
general fact with no project names. About one stack: `node {{cuppa}}/scripts/harness.mjs learn --stack <stack> --title "<fact>" --detail "<text>"`.
About anything else: `... learn --topic "<topic>" ...`. Releasing it (version bump, commit, push, `/plugin update cuppa@cuppa`)
happens in the plugin repo, only when asked.
