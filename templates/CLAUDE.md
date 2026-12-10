# {{name}}

A Rust (axum) daemon serving an embedded PWA to paired phones, using shared code and the UI kit from the `cuppa` plugin.
Fill in what this project does and how it is laid out.

## Commands

- Check everything (same as CI): `.\scripts\check.ps1`.
- Keep the shared code and the cuppa-ui kit in step with the masters:
  `node {{cuppa}}\scripts\harness.mjs status` (add `sync --write` to repair drift).
- Use PowerShell with `$env:USERPROFILE\.cargo\bin` on PATH. Rust formatting is `rustfmt.toml` (width 120).

## UI

- All UI, design and animation work starts with the `cuppa:cuppa-ui` skill. It routes review, polish and animation to
  Impeccable, Emil Kowalski's and Jakub Krehel's skills, and its rules (tokens, `references/motion.md`) win over theirs and
  over Motion's skills. `harness.mjs lint` enforces the mechanical part.

## Shared with the other projects (do not edit here)

- `src/pairing.rs`, `src/pairroutes.rs`, `src/admin.rs`, `src/shell.rs`, `src/autostart.rs`, `src/netguard.rs`, `src/applog.rs`, the
  phone-side `remote-client.js`, `pair-client.js`, the dashboard `admin.html` / `admin.js` and the kit in the `ui` folder are
  copies of masters in `{{cuppa}}`. Change the master, then run `harness.mjs sync --write`.
- Set `PAIRING_COOKIE` and `APP_NAME` in `src/lib.rs`. Phones are managed in the dashboard (tray > Open dashboard): add with a
  typed code, QR or link, rename, remove, pause pairing.

## Security rules

- Never trust the phone. Validate and clamp every message; drop what does not parse.
- The guard (Host and Origin checks, pairing cookie) must front every route.
- Never log keys, pairing secrets, stream links or other private data (`applog` is for events only).
- Every `unsafe` block gets a `// SAFETY:` comment.

## Adding a protocol message

1. Add the variant and its checks in the Rust protocol module, with a unit test.
2. Add valid and invalid examples to `tests/fixtures/protocol.json` and the name to `name()`/`ALL` in `tests/protocol.rs`.
3. Add the UI. `scripts\check.ps1` fails if the page sends something the fixture lacks.

## Learnings go back to the plugin

When something non-obvious is learned here (a platform quirk, a failed approach and why, a method that worked), record it in
the `cuppa` playbook so every other project benefits. Write it as a general fact with no project names:
`node {{cuppa}}\scripts\harness.mjs learn --topic "<topic>" --title "<fact>" --detail "<text>"`.
Read the `playbook` skill first (`references/index.md`) before starting similar work. Releasing the change (version bump,
commit, push, `/plugin update cuppa@cuppa`) happens in the plugin repo, only when asked.

## Gotchas

- Redirecting cargo's stderr in PowerShell prints a harmless `NativeCommandError`.
- Commit only when asked.
- `README.md` follows `{{cuppa}}\skills\harness\references\readme.md`: same sections in the same order, and the Tray and dashboard, Pairing and Sleep timer sections use the shared wording. Update it in the same change as the behavior.
