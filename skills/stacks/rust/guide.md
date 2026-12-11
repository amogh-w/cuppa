# Rust

How to build with Rust, and what earlier projects learned. Advice, not rules. Windows platform facts are in the playbook's `windows.md`; phone-driven servers are in `phone-remote-apps.md`.

## Setup

- Toolchain from [rustup](https://rustup.rs). Format with the `rustfmt.toml` that `init` writes (width 120, `use_small_heuristics = "Max"`).
- A server is usually axum on tokio; keep `src/lib.rs` (the app) separate from `src/main.rs` (startup), so tests can use the app.

## Worth running before you ship

```sh
cargo fmt --check
cargo clippy --all-targets -- -D warnings
cargo test
```

## Entries

## GNU toolchain needs `link-self-contained`

- **Found by:** the installed MinGW lacked `libgcc_eh`
- **Detail:** With `stable-x86_64-pc-windows-gnu`, set `link-self-contained=yes` in `.cargo/config.toml` and keep it unless the toolchain changes. Put `$env:USERPROFILE\.cargo\bin` on PATH first. A release build fails while the exe runs, so stop the process first.

## Release builds use the GUI subsystem: the log file is the only record

- **Detail:** A release exe has no console. Use a `--no-tray` flag or a debug build to see output. A rotating file log (512 KB, one `.1` copy) beside the settings or exe is the only record, so events worth finding later go through it.

## Editing gotchas

- **Detail:** Some files use CRLF; match the newline style when editing programmatically. Backslash escapes in inline shell or Python snippets get mangled; use small script files or the edit tools. A stray NUL byte once slipped into a Rust test string; write escapes explicitly (`\u{0}`). Redirecting cargo's stderr in PowerShell prints a harmless `NativeCommandError`.
