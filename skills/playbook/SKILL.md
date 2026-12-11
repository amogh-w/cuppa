---
name: playbook
description: The user's accumulated build knowledge that holds whatever the stack, kept so it never has to be rediscovered. Use at the start of any new app or tool, when reverse engineering an app, protocol, API or binary, when hitting a problem that may have been solved in an earlier project, and at the end of a piece of work to record what was learned. Triggers on "reverse engineer", "new project", "from scratch", "have I solved this before", "what did I learn", "add to the playbook", "capture learnings".
---

# playbook

Everything learned while building the user's apps lives here, so the next project starts from known ground. The other skills cover one area each (`cuppa-ui`: routing UI work and palettes, `stacks`: how to build with Rust, Python or web, `shared`: code modules and syncing them). This one covers what holds whatever the stack: how to approach work, platforms, protocols, and what turned out to be true.

## Before starting work

1. Read `references/index.md`. It lists every topic with a one-line summary.
2. Open only the topic files that match the task (reverse engineering, a new app from scratch, a platform, a protocol).
3. Say which entries you are relying on. If an entry looks outdated, check it against the code before trusting it.

## While working

Note anything non-obvious as it happens: a dead end and why, a tool that saved hours, a behaviour the docs got wrong, a decision and its reason. Do not wait until the end, because details are lost by then.

## After finishing (capture)

When a task ends, when something non-obvious was learned mid-task, or when the user says "add to the playbook":

1. A lesson about one stack (Rust, Python, web) goes in that stack's guide: use `--stack <stack>` below instead of `--topic`. Otherwise pick the topic in `references/index.md`; if none fits, make a new one.
2. Write the entry as a general fact about the technique or platform: what was true, how it was found out, when it applies (`references/entry-template.md`). Never name a project, a project path or a person, so the playbook works for any project, old or new.
3. Add it with `cuppa.mjs`, from any project:

   ```sh
   node "$CUPPA_HOME/scripts/cuppa.mjs" learn --topic "<topic>" --title "<fact>" --detail "<text>" --found "<how>" --use "<when>"
   ```
   ```powershell
   node "$env:CUPPA_HOME\scripts\cuppa.mjs" learn --topic "<topic>" --title "<fact>" --detail "<text>" --found "<how>" --use "<when>"
   ```

   A new topic also needs `--about "<one line for the index>"`. The command refuses duplicates, refuses to run from the plugin cache, and refuses an entry that mentions one of your projects (any id, name, folder or path in the clone's git-ignored `projects.local.json` or `cuppa.json`). Reword it as a general fact and run it again.
4. If an entry is now wrong, edit the topic file in the source repo to fix or delete it. A wrong entry costs more than a missing one.
5. If the lesson is code that more than one app needs, it belongs in `shared/` (see the `shared` skill), and the playbook entry only points there.
6. Tell the user what was added and where, so they can review it before it is released.

## Getting the update to every project

A project's Claude session reads the plugin from the installed copy (`~/.claude/plugins/cache`), which is a snapshot, so new entries are written in the source repo and reach projects in four steps:

1. Write the entry in the source repo with `learn` (above). `<cuppa repo>` is the git checkout of this plugin, and `CUPPA_HOME` should point at it. Use the `scripts/cuppa.mjs` inside that checkout.
2. Release: `cuppa.mjs release` (same path as above) bumps the version in `.claude-plugin/plugin.json` (`--bump minor` or `major` for bigger changes). Run the tests (`node --test "tests/*.test.mjs" "shared/*/*.test.mjs"`), then commit. Commit and push only when the user asks.
3. Publish: push to the plugin's git remote, which makes the change available to other machines and to anyone who installed it from the marketplace.
4. Pull: run `/plugin update cuppa@cuppa` wherever the plugin is installed. Claude Code only sees a change after a version bump, and until then a project keeps reading the old snapshot. To test an unreleased change, use `claude --plugin-dir <cuppa repo>`.

If the session that made the discovery cannot reach the source repo (another machine, a cloud session), put the entry text in the reply and ask the user to add it. Never edit the cache.

## What belongs here

Record methods that worked, tool choices and the reasons for them, platform quirks, protocol facts, failure modes, and decisions with their reasons.

Leave out anything you could learn by reading the project's code, step-by-step logs of one session, and secrets, tokens, keys or private data from the apps being studied. For reverse engineering, record the method and what you found about the structure, and never copy third-party code or credentials.

## Layout

- `references/index.md`: the table of contents. Keep one line per topic.
- `references/entry-template.md`: the shape of an entry.
- `references/<topic>.md`: one file per topic, newest entries first. Topics: new app, reverse engineering, security, Windows, phone remote apps, local AI and OCR, data and caching, themes and forks, dev environment. Stack guides live in the `stacks` skill.
