# Dev environment

Setup facts for building and running things on Windows 11. Entries use `entry-template.md`, newest first.

## Run a dev build next to the installed release without touching its data

- **Detail:** A local launcher script, excluded in `.git/info/exclude`, points `APPDATA` and `LOCALAPPDATA` at a dev folder, so the dev build gets its own data and its own single-instance lock and runs beside the release. The first run seeds the dev profile from the real one (excluding lock and port files); a switch reseeds. Run Gradle with `--no-daemon`, because a reused daemon could carry the real `APPDATA` into the app. Use the JDK the code needs (one app needed 21 for `java.lang.foreign`, whatever its CI yaml says). Native bridges may need VS 2022 Build Tools (C++) and the WebView2 SDK; a `vswhere.exe` not recognized message is harmless.

## Compose Hot Reload quirks

- **Detail:** A saved change is live in about 10 seconds; changing a public declaration in common code recompiles nearly everything (about 2 minutes). Video does not play without `--add-opens=java.desktop/java.awt=ALL-UNNAMED` and `--add-opens=java.desktop/sun.awt.windows=ALL-UNNAMED` in `JDK_JAVA_OPTIONS`. Do not run `gradlew` while hot reload runs. Restart after editing a large screen file (`NoSuchMethodError`, `DevelopmentEntryPoint child is null`) or after adding fields to an existing `object` (static state resets; key collectors on the flow). New Ktor routes need only the server toggled off and on.

## Python through uv, frontend through Node

- **Detail:** `uv sync --extra <name>`, `uv run pytest`, a single test as `uv run pytest tests/test_x.py::test_name`. Frontend: `npx tsc -b` for types and `npm run build` for the bundle; with no frontend test runner, check UI in the browser. A tray script (pystray) can mirror the Rust shell: open, copy phone link, start with Windows, open log folder, restart, exit.

## PowerShell habits

- **Detail:** Use PowerShell and put `$env:USERPROFILE\.cargo\bin` on PATH first. Start a program detached with `Start-Process`; stop one with `Get-Process <name> | Stop-Process -Force`. When Python is not installed, do the job in PowerShell instead of installing it for one script. Redirecting a native program's stderr adds a harmless `NativeCommandError`.

## Plugin source versus plugin cache

- **Detail:** Edit a Claude Code plugin in its source repository, never in `~/.claude/plugins/cache` (a managed snapshot). After a change bump `version` in `.claude-plugin/plugin.json` and run `/plugin update`. A script that finds its files relative to itself works from either place.
