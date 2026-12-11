---
description: Say what you want; cuppa picks the right command or skill
argument-hint: "<anything>"
---

The user wants: $ARGUMENTS

Pick the one cuppa command below that fits best, say which in one line, then do what that command's file in this plugin's `commands/` folder says, with the request as its arguments. If several fit, prefer the earlier group in this list; within UI, Impeccable comes before Emil, and Emil before Jakub. If none fits, say so and answer directly.

Router:
- `/cuppa:ask <anything>`: Say what you want; cuppa picks the right command or skill
- `/cuppa:help`: List every cuppa command with an example

Projects:
- `/cuppa:new <folder> <stacks, e.g. python or rust,web>`: Start a new project from cuppa's stack guides
- `/cuppa:register [folder] [stacks]`: Add an existing project to the local project list
- `/cuppa:projects`: List the projects on this machine that use cuppa

Shared code:
- `/cuppa:sync [--write]`: Show what shared code differs in your projects, or copy it in
- `/cuppa:modules`: List the shared modules, their stacks and which projects use them

Learnings:
- `/cuppa:learn <what you learned>`: Record a lesson so future projects start from it
- `/cuppa:recall <topic or problem>`: Check what you already learned about something
- `/cuppa:release [patch|minor|major]`: Bump cuppa's version so installs pick up changes

UI:
- `/cuppa:ui <what you want done to the UI>`: Any UI work, routed to Impeccable, Emil or Jakub
- `/cuppa:polish [screen, page or component]`: Critique and polish a screen with Impeccable
- `/cuppa:animate <what should move>`: Build or fix an animation with Emil's skills
- `/cuppa:a11y [screen, page or component]`: Check and fix accessibility with Jakub's skills
- `/cuppa:theme <app or tool> [flavor]`: Theme an app, terminal, editor, chart or doc with Catppuccin

Docs and writing:
- `/cuppa:audit-docs [folder]`: Check every doc in this repo for stale claims
- `/cuppa:trim-docs [folder]`: Trim CLAUDE.md and other agent docs down to what matters
- `/cuppa:humanize <file>`: Rewrite AI-sounding prose in a file
- `/cuppa:pdf <file.md> [-o out.pdf]`: Turn a Markdown file into a styled PDF report

Git:
- `/cuppa:commit [push]`: Commit in your style (and push if you say so)

Engineering:
- `/cuppa:grill <plan or idea>`: Stress-test a plan with questions, writing a glossary and decisions as you go
- `/cuppa:tdd <feature or bug>`: Build a feature or fix a bug test-first
- `/cuppa:review [since]`: Review changes since a commit, branch or tag
- `/cuppa:debug <symptom>`: Diagnose a hard bug or slowdown
