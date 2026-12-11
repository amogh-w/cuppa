---
name: stacks
description: "How to build each kind of project, so every app starts from what earlier ones learned. Use when starting a new project or working in one built with Rust, Python, or web front ends (React, Vite, Tailwind, a PWA page), or a mix such as a Rust or Python server with a web page; when choosing how to set one up, what to run before shipping, or moving an older project onto cuppa. Triggers on \"new project\", \"start an app\", \"build a … app\", \"set up\", \"scaffold\", \"Rust\", \"Python\", \"React\", \"Vite\"."
---

# stacks

This skill points you at the instructions for each stack and stops there. Nothing here fails a project.

## Route

| The project is | Read |
| --- | --- |
| Rust (CLI, server, Windows program) | `rust/guide.md` |
| Python (CLI, server, scripts, AI pipelines) | `python/guide.md` |
| A web front end (React/Vite app, or a page served by another program) | `web/guide.md` |
| A mix (for example a Rust server with a phone page) | every guide that applies |

Read the guides before writing code. Each one has a Setup section, a list of what is worth running before you ship (advice only), and Entries, which hold what earlier projects learned. For other work:

- UI, design, motion or theming: the `cuppa-ui` router.
- Anything that applies to every stack (security, reverse engineering, Windows, phone remote apps, data and caching): the `playbook` topics.
- Code another app already has (pairing, tray, the dashboard): the `shared` skill.

## Start or move a project

`cuppa.mjs init <dir> --id <id> --stack <a[,b]>` writes `CLAUDE.md`, `README.md` and the starter files from each stack's `files/`. `references/new-project.md` has the steps, including how to bring an older project onto this layout, and `references/readme.md` lists the README sections.

## Record what you learn

A lesson about one stack goes into its guide with `node <cuppa repo>/scripts/cuppa.mjs learn --stack <stack> --title "<fact>" --detail "<text>"`. The `playbook` skill explains how to write an entry. To add a stack, create a folder with a `guide.md`, plus `files/` if it has starter files.
