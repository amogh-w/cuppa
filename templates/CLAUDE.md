# {{name}}

Built with: {{stacks}}. Fill in what this project does and how it is laid out.

## How to work here

- Before writing code, read the `cuppa:stacks` guide for each stack above. It says how to set up, build and ship with
  that stack, what is worth running before shipping, and what earlier projects learned.
- All UI, design and animation work starts with the `cuppa:cuppa-ui` skill. It routes each request to Impeccable,
  Emil Kowalski's or Jakub Krehel's skills, in that priority order, and points theme and colour work at its palettes.
- Before similar work, check the `cuppa:playbook` topics (security, reverse engineering, Windows, phone remote apps and others).
- Run the prose of docs and the README through the `humanizer` skill.
- Commit only when asked.

## Shared code (if this project takes any)

Files copied from `{{cuppa}}` (shared modules) are copies, and their masters live there. To change one, edit the
master and run `node {{cuppa}}/scripts/cuppa.mjs sync --write`. List the copied files here once the project has some.

## Learnings go back to the plugin

When you learn something non-obvious here (a quirk, a failed approach and why it failed, a method that worked), record
it as a general fact with no project names; `learn` refuses an entry that names this project. For a lesson about one stack, run
`node {{cuppa}}/scripts/cuppa.mjs learn --stack <stack> --title "<fact>" --detail "<text>"`; for anything else, use
`learn --topic "<topic>"` instead. Releasing it (version bump, commit, push, `/plugin update cuppa@cuppa`) happens in the
plugin repo, and only when asked.
