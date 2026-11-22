# Windows and Rust

Facts about building a Windows program in Rust (axum, tray, Win32). Entries use `entry-template.md`, newest first. Shared modules for these programs are described in the `harness` skill.

## GNU toolchain needs `link-self-contained`

- **Found by:** the installed MinGW lacked `libgcc_eh`
- **Detail:** With `stable-x86_64-pc-windows-gnu`, set `link-self-contained=yes` in `.cargo/config.toml` and keep it unless the toolchain changes. Put `$env:USERPROFILE\.cargo\bin` on PATH first. A release build fails while the exe runs, so stop the process first.

## Release builds use the GUI subsystem: the log file is the only record

- **Detail:** A release exe has no console. Use a `--no-tray` flag or a debug build to see output. A rotating file log (512 KB, one `.1` copy) beside the settings or exe is the only record, so events worth finding later go through it.

## Sleep: call `SetSuspendState` in-process, never via `rundll32`

- **Found by:** a PC with hibernation enabled hibernated instead of sleeping
- **Detail:** `rundll32 powrprof.dll,SetSuspendState 0,1,0` hibernates because rundll32 does not parse that argument string. Call `SetSuspendState(0, 1, 0)` in-process on its own thread; it returns only after the PC wakes.

## Held input: release everything when a connection ends

- **Detail:** Remember which buttons and keys were pressed with `down` and not released with `up`, and release them all when the connection ends. A Wi-Fi drop mid-drag otherwise leaves a button or modifier stuck.

## Bringing a window to the front

- **Detail:** The foreground lock refuses `SetForegroundWindow` from a background process; tapping F24 first lets it through. List app windows like the taskbar does: visible, unowned, not cloaked, not a tool window. Hand out opaque keys for apps, windows and icons.

## Clipboard

- **Detail:** Another program may hold the clipboard, so retry every call. Accept only `image/png` bodies and check the PNG's dimensions before decoding. Limit text patterns and length.

## Win32 shell and icon calls

- **Detail:** Run icon extraction and `ShellExecute` serialized on a COM-initialized thread. Do not cache a failed lookup.

## A hung helper must not block every writer

- **Detail:** Open the pipe to a helper in no-wait mode. If it stops reading and the pipe fills, a write fails at once, the link is dropped and reconnected, and the event is handled locally. Otherwise one hung helper blocks all input.

## Tray, single instance, restart, autostart

- **Detail:** One copy per port; a second launch opens the first one's dashboard. A `--restarted` flag makes the new copy wait for the old one's lock and port. A `--startup` flag, written by Start with Windows (a `HKCU\...\Run` value, no admin needed), skips the first-run dashboard. Run the server on a worker thread while the main thread runs the Win32 message loop.

## Dead peers: ping and drop

- **Detail:** Ping every 15 s and drop a peer silent for 45 s. The client reconnects with backoff, on return to the page, and detects a silent link.

## Pointer feel

- **Detail:** LAN WebSocket latency with `TCP_NODELAY` is enough (no UDP). The phone sends one move per animation frame; the PC queues deltas and a pacer thread releases them in small steps (exponential drain, about 15 ms time constant). Clicks and scrolls flush the queue first so they land where the finger stopped.

## The server is the authority for timers

- **Detail:** The PC keeps a countdown and acts itself, so it works if the phone drops. Use a generation counter so a replaced or cancelled watcher exits without acting. Measure progress on the PC and let the phone re-sync from a poll. An end-of-episode timer re-checks the media session when due and extends if the same title still has time left.

## A protocol contract with three checks

- **Detail:** A fixture of valid and invalid messages, a test with an exhaustive `match` over message names (it does not compile until a new name is added), and a scan of the phone page for what it sends. The check fails if the page sends something the fixture lacks.

## Editing gotchas

- **Detail:** Some files use CRLF; match the newline style when editing programmatically. Backslash escapes in inline shell or Python snippets get mangled; use small script files or the edit tools. A stray NUL byte once slipped into a Rust test string; write escapes explicitly (`\u{0}`). Redirecting cargo's stderr in PowerShell prints a harmless `NativeCommandError`.
