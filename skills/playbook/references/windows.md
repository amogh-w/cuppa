# Windows

Facts about building programs for Windows in any language: Win32 calls, the tray, power, installers, widgets that install tools into other programs, and self-update. Entries use `entry-template.md`, newest first.

## Sleep: call `SetSuspendState` in-process, never via `rundll32`

- **Found by:** a PC with hibernation enabled hibernated instead of sleeping
- **Detail:** `rundll32 powrprof.dll,SetSuspendState 0,1,0` hibernates because rundll32 does not parse that argument string. Call `SetSuspendState(0, 1, 0)` in-process on its own thread; it returns only after the PC wakes.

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

## Split a UWP widget from a full-trust helper

- **Detail:** The widget is only the interface. A full-trust helper finds the target, downloads, installs and removes files, and talks to the widget over an in-package app service. The helper runs a Windows message loop and exits when Windows asks programs to close, so other installers (such as an app-store repair) never wait on it.

## Record every change so uninstall restores byte for byte

- **Detail:** Write a manifest of every added or replaced file with backups. Remove only what the tool made; leave the user's own files alone (a folder that was already there, a program's own DLL). Windows locks files while a program runs, so offer "uninstall when it closes". Refuse folders that can never hold a target (Windows, Common Files, top of Program Files) and do not install into WindowsApps.

## Refuse risky targets by default

- **Detail:** Injecting into a game can trip anti-cheat and get an account banned. Detect a list of anti-cheat systems and refuse, and say plainly that no list is complete (single-player only). Some games start their anti-cheat even for the offline mode; the block stays for those.

## Self-update without the API and without Task Scheduler

- **Found by:** Task Scheduler was tried first; on some devices the task never ran
- **Detail:** Read the newest release from the redirect of `.../releases/latest` (no API, so no rate limit), compare with the installed package version, download the zip into a path with no spaces under `%ProgramData%`, and run `install.ps1` outside the app's package from a small self-minimizing `.cmd`. Follow its log file live, report failures with Try again, close the app's own processes before installing, and retry starting the helper up to three times afterwards. For data files that change often (presets, lists) fetch on a timer; the copy with the higher `version` wins.

## Retry a folder rename while antivirus scans new files

- **Detail:** After unpacking, renaming the new folder can fail while antivirus holds it. Retry, then fall back to copying.

## Verify downloaded third-party files

- **Detail:** Check signatures or SHA-256 digests (vendor DLLs must be signed and unmodified; a plugin must match the release asset digest and be a Windows DLL), pin a known version as a fallback when an API is unreachable, and state what the tool downloads and that nothing else is sent. A support report removes the Windows user name and is saved locally, never sent.

## Free tool, own certificate

- **Detail:** A free widget is signed with its own certificate, so install asks for administrator rights once to trust it. For a permanent certificate create it once and store the PFX and password as CI secrets; without them every build gets a fresh certificate and users approve every update. Updates install over older versions because Windows matches the publisher name. All of the Game Bar SDK's private interfaces must be registered in the package manifest or Game Bar shows "something isn't playing nice".

## Overlay sizes as a share of screen height

- **Detail:** Fixed percentages of the window's height make every size step proportionally bigger on any resolution; remember the height per target. Check which ini key an older build of the injected tool reads before relying on a newer one.
