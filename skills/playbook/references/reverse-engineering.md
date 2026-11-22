# Reverse engineering

Method, tools and findings from studying an app, a protocol or a binary. Entries use `entry-template.md`, newest first.

Only work on software you own, have permission to study, or may analyse for interoperability. Never store credentials, keys, tokens or copied third-party code here.

## Method checklist

1. State the goal in one line (what a companion app must be able to do).
2. Read what ships first: strings of the binary, config files, scripts, the app's own mods. Nothing needs to run for this.
3. Then read the public source of the open parts (a shell, a web bundle) and check the live bundle against it. Build ids change; record which build a fact was checked against.
4. Tag every fact with how it is known: CONFIRMED (read in a file or in binary strings), SOURCE (checked in public source or a live bundle), INFERRED (reasoned, not observed), UNKNOWN (needs a runtime test). When a later section corrects an earlier one, mark it "(corrected)" and say the later one wins.
5. Keep a list of open questions that need a running app. Start the runtime phase with a logging-only hook that records both directions of traffic, then save sanitized captures as test fixtures.
6. Write a finding down as soon as it is confirmed. Reproduce behaviour in a small test before building on it.

## Entries

## Hook an app's existing keyboard navigation instead of inventing a parallel protocol

- **Found by:** reading the app's navigation code before designing a remote
- **Detail:** The remote only says which button; the app decides what it means on the current screen. Outside a player, send synthetic key press and release pairs to the UI toolkit's input component (selection often fires on key-up and held arrows wait for key-up, so both events are needed) and recover focus first. Inside a player whose controls are a separate child window, key events cannot reach it; use a command flow that the player's runtime collects, following a pattern the app already has (for example a watch-party feature).
- **Use it when:** adding remote control to an app that already has keyboard or D-pad navigation.

## Take a vendor's runtime config from the installed release

- **Found by:** running `javap -constants` on the generated config classes inside the installed release's jar
- **Detail:** A dev build needed the maintainer's keys to sign in. They were read from the release instead of guessed. Keep them in a git-ignored local properties file, never commit or print them, and extract them again after a release update.
- **Use it when:** a dev build of a program you contribute to needs keys that only the release has.

## A shell that embeds a web app: wrap the transport, never overwrite the page's hooks

- **Found by:** reading the shell's injected shim, the web bundle and the shell's source
- **Detail:** The shim saves a reference to the original `chrome.webview.postMessage`, so patching `postMessage` does not see the page's traffic. To observe page-to-native messages, replace the saved transport's `send` before the page grabs it (injected scripts run at document creation, so this works). To observe native-to-page messages, add a second `chrome.webview` `message` listener and `JSON.parse(ev.data)` (it is a string). Never overwrite `window.onload` (the shim uses it to tell the page a shell exists) or the transport's `onmessage` (the page assigns it during its handshake). A message to the shell needs its `method` field or it is ignored.
- **Use it when:** hooking into any app that wraps a web UI in a native shell (WebView2, Qt WebChannel, Electron).

## Injected scripts run on every document and re-run forever if they throw

- **Found by:** reading how a shell registers scripts with `AddScriptToExecuteOnDocumentCreated`
- **Detail:** They run before page scripts on every top-level navigation, including pages that are not the app. Load order is by path (case-insensitive); `00-` or `zz-` prefixes force first or last. If the shell retries a throwing script on a timer (25 ms here), a transient error becomes an endless loop, so catch errors and use retry timers. Guard with an idempotency flag, check `location.origin` before opening sockets, and remember `document.body` does not exist yet. File edits need an app restart.
- **Use it when:** writing or debugging an injected script in any embedded browser.

## A newer shell may add a default-deny command allowlist

- **Found by:** comparing a shipped exe's strings (no allowlist) with the current source (default-deny filter)
- **Detail:** Blocked calls are answered with a "blocked" event and extra names go in an ini section. The app's own mods used a command not on the default list, so updating the exe would have broken them silently. Design for allowlisted calls where possible, handle "blocked" replies in the UI, and read the shell version from the handshake instead of hard-coding one.
- **Use it when:** depending on a binary you do not build, where a newer release could tighten what it accepts.

## Hashed CSS class names: select by stem, and expect different hashes per page

- **Found by:** extracting 269 hashed classes from scripts and checking them against the live CSS of two builds (208 of 216 matched one build, 175 the other)
- **Detail:** Names look like `board-row-CoJrZ`: a stable stem plus a 5-character hash that changes on rebuild, and the same stem can carry different hashes on different pages. Use `[class*="board-row-"]`, label text or `title` attributes instead of hard-coded hashes, and keep a fallback. Pin to a known web build when the DOM must match exactly.
- **Use it when:** scripting against any CSS-modules page you do not control.

## State shared with the screen: mirror it, do not dispatch into it

- **Found by:** reading how an app's store models are loaded by its routes
- **Detail:** When one store drives the screen, dispatching a load from a remote changes what the screen shows. Mirror (listen for state changes, forward sanitized slices) for now-playing and detail; browse independently (call the content APIs yourself) for lists and search; send only a deep link to the page when the user picks something. Deep links in the data are ready-made routes, so never build routes yourself.
- **Use it when:** adding a second screen or remote to an app with one global state.

## Strip secrets from state before it leaves the machine

- **Detail:** Whitelist fields per outgoing message instead of forwarding raw state. Session keys, account emails, third-party access tokens, server URLs and any URL carrying an API key or debrid token must not be sent or logged. Add-on and plugin URLs can embed user tokens too.
- **Use it when:** forwarding any app state to a phone or a log.

## Launch content from outside through the app's own single-instance handoff

- **Found by:** reading how a shell passes a second launch's argument to the first instance (`WM_COPYDATA`)
- **Detail:** The first instance maps URL schemes and file arguments to page actions (a route jump, a torrent open, a file open), so a daemon can start the exe with a URL and avoid DOM work. Messages that arrive before the page reports ready are queued.
- **Use it when:** a single-instance app accepts URL schemes or file arguments.

## Throttle high-rate properties before they reach a phone

- **Detail:** A time-position property can fire many times per second. Send one update per second and send immediately on pause, track or duration changes.

## Drive an installer from facts the OS gives you: import tables, loaded modules, logs

- **Found by:** automating setup of a tool that injects a DLL into other programs
- **Detail:** To decide which proxy DLL name a program will load, read its exe's import table (Windows loads imported DLLs from the program's folder at startup). To know it worked, read the running process's loaded modules and the tool's own log. If nothing from the folder loaded the DLL after 30 seconds, try the next name, remember the one that works per exe, and ask for a restart. Check generated ini key names against the tool's shipped ini, not against memory.
- **Use it when:** automating setup of a tool that injects into other programs.
