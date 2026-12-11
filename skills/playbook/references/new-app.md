# New app from scratch

Process rules and lessons for starting a project. Entries use `entry-template.md`, newest first. Topic files with more detail: `security.md`, `windows.md`, `phone-remote-apps.md`, `data-and-caching.md`, `dev-environment.md`. Read the `stacks` guides for the project's stacks first, and for a new UI load the `cuppa-ui` skill.

## Starting checklist

1. Pick the stacks and start it with `harness.mjs init --stack` (the `stacks` skill); check `index.md` for an earlier solution to part of this.
2. Decide what will be shared with other apps before writing it (the `shared` skill, `references/new-module.md`).
3. On day one, decide what you will run before shipping (format, lint, tests; the stack guide lists them), before features.
4. Write the project's `CLAUDE.md` early: commands, layout, rules, gotchas.
5. Write the security rules before the first route (`security.md`).
6. Decide cache and version stamps so stale output cannot survive a change (`data-and-caching.md`, the web stack guide).

## Entries

## KISS phases: each phase ends with something that works on a real device

- **Detail:** Do not start the next phase until the current one works. Reuse what exists. One way to do each thing; no fallbacks, options or abstractions "for later". Cut anything not needed for the first real use. In a remote, the phone only says which button and the desktop decides what it means.

## Choose the simplest transport and say why

- **Detail:** WebSocket JSON with `TCP_NODELAY` is enough for a LAN remote. No native settings GUI: a loopback admin page plus a settings file under `%APPDATA%`. Write down what is out of scope (Bluetooth, auto-update, screen mirroring, telemetry).

## Keep a short design doc

- **Detail:** One table of features with the simplest approach for each, what is done, what is planned, and what is out of scope, plus the security model and the message protocol. Update it with the behavior.

## Repo hygiene

- **Detail:** Do not mention, name or link another product a project resembles; describe it as its own idea. Local-only ignore rules go in `.git/info/exclude`, not `.gitignore` (dev launchers, personal plans). Commit only when asked; never push or amend unless asked; commit only your own changes. Prose, comments and commit messages use the plain hyphen, never em or en dashes. No real personal data in docs, screenshots or tests.

## READMEs follow one shape

- **Detail:** Same sections in the same order in every project (the `stacks` skill's `references/readme.md`); shared sections use shared wording changed everywhere together. Update the protocol table and roadmap in the same change as the behavior.
