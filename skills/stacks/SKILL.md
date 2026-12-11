---
name: stacks
description: "How to build each kind of project, so every app starts from what earlier ones learned. Use when starting a new project or working in one built with Rust, Python, or web front ends (React, Vite, Tailwind, a PWA page), or a mix such as a Rust or Python server with a web page; when choosing how to set one up, what to run before shipping, or moving an older project onto cuppa. Triggers on \"new project\", \"start an app\", \"build a … app\", \"set up\", \"scaffold\", \"Rust\", \"Python\", \"React\", \"Vite\"."
---

# stacks

A guide, not a checker: it takes you to the right instructions and stops there. Nothing here fails a project.

## Route

| The project is | Read |
| --- | --- |
| Rust (CLI, server, Windows program) | `rust/guide.md` |
| Python (CLI, server, scripts, AI pipelines) | `python/guide.md` |
| A web front end (React/Vite app, or a page served by another program) | `web/guide.md` |
| A mix (for example a Rust server with a phone page) | every guide that applies |

Read the guides before writing code. Each has **Setup**, **Worth running before you ship** (advice) and **Entries** (what earlier projects learned). Then:

- UI, design, motion or theming: the `cuppa-ui` router.
- Something that holds for any stack (security, reverse engineering, Windows, phone remote apps, data and caching): the `playbook` topics.
- Code another app already has (pairing, tray, the UI kit): the `shared` skill.

## Start or move a project

`references/new-project.md`: `harness.mjs init <dir> --id <id> --stack <a[,b]>` writes `CLAUDE.md`, `README.md` and the stacks' starter files (`files/` in each stack), and how to bring an older project onto this layout. README sections: `references/readme.md`.

## Record what you learn

A lesson about one stack goes into its guide: `node <cuppa repo>/scripts/harness.mjs learn --stack <stack> --title "<fact>" --detail "<text>"` (entry rules: the `playbook` skill). A new stack is a new folder with a `guide.md` (and `files/` if it has starter files).
