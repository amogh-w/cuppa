# Playbook index

One line per topic. Learnings are grouped by topic, not by project. A topic holds whatever the stack; a lesson about one stack (Rust, Python, web) goes in that stack's guide in the `stacks` skill instead. Add a line when you add a file.

| Topic | File | Covers |
|---|---|---|
| New app from scratch | `new-app.md` | Starting checklist, process rules, repo hygiene, choosing the simplest design |
| Reverse engineering | `reverse-engineering.md` | Method, confidence tagging, embedded web shells, injected scripts, studying vendor binaries |
| Security | `security.md` | Pairing, validating client input, SSRF, secrets, LAN servers |
| Windows | `windows.md` | Win32, power, foreground windows, clipboard, tray and autostart, helper processes, installing into other programs, self-update, signing |
| Phone remote apps | `phone-remote-apps.md` | Phone-driven servers: setting one up with the shared modules, input, dead peers, timers, protocol contract, README text |
| Local AI and OCR | `local-ai-and-ocr.md` | GPU and model setup, crashes, prompts, translation and image pipelines |
| Data and caching | `data-and-caching.md` | Transactions, migrations, caches, versions, test data |
| Themes, templates and forks | `themes-and-forks.md` | Extending other people's code, upstream compatibility, theme development |
| Dev environment | `dev-environment.md` | Running dev builds beside releases, hot reload, shells, plugin source |
| Stacks: Rust, Python, web | `../../stacks/SKILL.md` | How to build with each stack and what was learned (own skill) |
| Shared code, UI kit and UI routing | `../../shared/SKILL.md`, `../../cuppa-ui/SKILL.md` | Shared modules, the UI kit (`shared/ui-kit`) and the cuppa-ui router (own skills) |

Topics not yet written down: add them as they come up (a platform, a protocol, a tool, a recurring failure).
