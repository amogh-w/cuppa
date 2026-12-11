# What is shared, and why

Most of the shared code so far came from phone remote apps: Windows programs that serve a phone web app (PWA) and talk to it over one WebSocket (the playbook's `phone-remote-apps.md`). Projects in other stacks take only what fits them; `harness modules` shows each module's stacks.

```
phone (PWA)  --- HTTP + WebSocket, LAN, paired cookie --->  daemon (Rust, axum)
                                                              |-- an app that injects input on this PC
                                                              |-- an app that relays to another program over a loopback bridge
```

## What is shared, and where it comes from

| Thing | Master | Why shared |
|---|---|---|
| UI kit (`kit.css`, `palette.css`, `ui.js`, `icons.mjs`, optional `theme.js`) | `shared/ui-kit` (`palette.css` from `skills/cuppa-ui/palettes/catppuccin`) | One look for every app |
| Shared modules (pairing, dashboard, tray, sleep timer, network guard, phone link, event log, and more to come) | `shared/<module>/` | Features more than one app needs. One folder and `module.json` per module, tagged with its stacks; `harness modules` is the catalog |
| Stack starter files (`rustfmt.toml`, `pyproject.toml`) | `skills/stacks/<stack>/files` | Copied once by `init`, then the project's own |

A phone remote app sets only what differs: `PAIRING_COOKIE` and `APP_NAME` in `lib.rs`, the two trait impls (`PairHost`, `AdminHost`) on its state type, its tray icon bytes and the log folder.

## Pairing, dashboard and tray

One offer carries three ways in: the 6-digit code a person types on the phone's pair screen (no camera needed), a QR, and a link whose secret is the token. Offers last 5 minutes and work once; 5 wrong tries lock pairing for 5 minutes. The PC side is the dashboard at `/admin` on loopback only (peer and `Host` must be loopback, every change needs `X-Admin: 1` and a matching `Origin`). The tray opens it, and also offers Pause pairing, Restart and Exit. Restart starts a fresh copy with `--restarted` (it waits for the old one's lock and port); `--startup` is written by Start with Windows and keeps the dashboard from opening at login. One copy runs per port: a second launch opens the dashboard of the first.

## One look, one behavior

Every app loads the same `theme.js`, so flavor, accent (default lavender) and corner radius are chosen the same way, stored under `ui-flavor`, `ui-accent`, `ui-radius`, and survive in the same controls (`data-flavor`, `data-accent`, `data-radius`). App data keys use the app prefix (for example `app_`). What each app adds on top uses kit tokens only; a widget needed by more than one app moves into the kit.

## What is deliberately not shared

- The protocol enums and their validation (for example a `Msg` or `Cmd` enum). They differ in shape and rules; each has a contract fixture instead (`tests/fixtures/protocol.json`) checked by a Rust test and a Node test against the phone page.
- Error handling style, settings storage and CLI flags.
- HTTPS: not used; the apps run on the user's LAN.

## Keeping copies in step

`harness.mjs sync` lists any project copy that differs from its master, and `sync --write` copies the masters over. It is a report and a copy, never a gate: what a project runs before shipping is up to the project (the stack guides suggest what is worth running).
