# Phone remote apps

Apps driven from a phone on the same network, where a small server on the computer serves a web page to paired phones. The pattern works in any language, and the shared modules (`pairing`, `dashboard`, `tray`, `netguard`, `applog`, `phone-link`, `sleep-timer`) implement much of this in Rust. Entries use `entry-template.md`, newest first.

## Setting one up with the shared modules

1. `cuppa.mjs init <dir> --id <id> --stack rust,web`, then add the project to `cuppa.json` with the modules it takes, for example `"modules": { "pairing": { "rs": "src", "js": "web" }, "dashboard": { "rs": "src", "js": "web", "html": "web" }, "tray": { "rs": "src" }, "netguard": { "rs": "src" }, "applog": { "rs": "src" }, "phone-link": { "js": "web" } }`.
2. Keep the pairing screen inside the page as a region: `"regions": { "pair-screen.html": { "file": "web/index.html", "marker": "pair-screen" } }` and `<!-- cuppa:pair-screen:start -->` / `<!-- cuppa:pair-screen:end -->` on two lines in the page, then `sync --write`.
3. In `src/lib.rs`: the `pub mod` lines for the modules, `PAIRING_COOKIE` and `APP_NAME`; implement `pairroutes::PairHost` and `admin::AdminHost` for the app state; merge `pairroutes::routes()` and `admin::routes()`; let the guard pass `pairroutes::PUBLIC_PATHS` and `admin::is_admin_path`. `main.rs` calls `shell::single_instance`, `shell::run_tray` and handles `--startup` and `--restarted` (copy an existing project's).
4. The dashboard serves `app.css`, `ui.js`, `theme.js` and an icon sprite from the app's embedded assets; supply files with those names or change `admin.html` in the copy.
5. Add the protocol contract (below): `tests/fixtures/protocol.json`, `tests/protocol.rs`, `tests/frontend_protocol.test.mjs`.

## Rules worth keeping

- Never trust the phone. Validate and clamp every message; drop what does not parse.
- The guard (Host and Origin checks, pairing cookie) fronts every route.
- Never log keys, pairing secrets, stream links or other private data; the log is for events only.
- Adding a protocol message: the variant and its checks in the server with a unit test, valid and invalid examples in the fixture, the name in the exhaustive test, then the UI.

## README shared text

Apps built on the shared modules describe the same behaviour in the same words. Only the name, port and defaults change between them.

### Tray and dashboard

> The tray icon (near the clock) opens the dashboard and has Pair a phone, Copy phone link, Pause pairing, Start with Windows, Open log folder, Restart and Exit. The dashboard is at `http://127.0.0.1:<port>/admin` and opens only on the PC itself. It lists paired devices, adds a device (with an optional name), renames and removes devices, and pauses pairing. Only one copy runs per port: starting it again opens the dashboard of the running one. Start with Windows launches it quietly (no dashboard). Closing the console or launcher window does not stop it; use Exit in the tray.

### Pairing

> A phone pairs once, then stays paired until it is removed. The dashboard shows one offer with three ways in: a 6-digit code to type (no camera needed), a QR code, and a link. An offer lasts 5 minutes and works once. Five wrong codes in a row pause pairing for 5 minutes. Each phone gets its own key; only a hash of it is kept on the PC. Pause pairing stops new phones without disconnecting the paired ones.

### Sleep timer

> Choose 10 sec (a test), 15, 30 or 45 min, 1 or 2 hours, or the end of the episode. The PC keeps the countdown, so it still sleeps if the phone disconnects, and every connected phone shows the same timer. An end-of-episode timer waits while the episode is still playing (paused, for example). It can be cancelled at any time.

## Entries

## Held input: release everything when a connection ends

- **Detail:** Remember which buttons and keys were pressed with `down` and not released with `up`, and release them all when the connection ends. A Wi-Fi drop mid-drag otherwise leaves a button or modifier stuck.

## Dead peers: ping and drop

- **Detail:** Ping every 15 s and drop a peer silent for 45 s. The client reconnects with backoff, on return to the page, and detects a silent link.

## Pointer feel

- **Detail:** LAN WebSocket latency with `TCP_NODELAY` is enough (no UDP). The phone sends one move per animation frame; the PC queues deltas and a pacer thread releases them in small steps (exponential drain, about 15 ms time constant). Clicks and scrolls flush the queue first so they land where the finger stopped.

## The server is the authority for timers

- **Detail:** The PC keeps a countdown and acts itself, so it works if the phone drops. Use a generation counter so a replaced or cancelled watcher exits without acting. Measure progress on the PC and let the phone re-sync from a poll. An end-of-episode timer re-checks the media session when due and extends if the same title still has time left.

## A protocol contract with three checks

- **Detail:** A fixture of valid and invalid messages, a test with an exhaustive `match` over message names (it does not compile until a new name is added), and a scan of the phone page for what it sends. The check fails if the page sends something the fixture lacks.
