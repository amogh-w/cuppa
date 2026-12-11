# README convention

Every project has a `README.md` with the same sections in the same order, so a reader who knows one can find their way around the others. `cuppa.mjs init` starts it from `templates/README.md`. The README is for people who want to use or understand the project, and `CLAUDE.md` is for contributors and the assistant. The README says what the project does and why; `CLAUDE.md` says how to change it, and the two should not repeat each other.

## Sections, in this order

| # | Section | Required | Holds |
|---|---|---|---|
| 1 | `# Name` + intro | yes | What it does and for whom, in two sentences. |
| - | Screenshot | no | One, right under the intro. Fictional data only. |
| 2 | `## Features` | yes | One bold name and one line each. Group with bold labels past ten items. |
| 3 | `## Quick start` | yes | Requirements, the run command, first-run steps, then `### Options` (flag table) if it has flags. |
| 4 | Project-specific sections | if any | What the user needs to know about how it behaves. A phone remote app uses the shared text in the playbook's `phone-remote-apps.md`. |
| 5 | `## Architecture` | yes | How the parts fit. A diagram or short list, then a paragraph per part. |
| 6 | `## Security` | if it serves or stores anything | What is protected and what is not. |
| 7 | `## Project layout` | yes | A tree with one line per entry. |
| 8 | `## Development` | yes | Build, test and format commands (from the stack guides). Points at `CLAUDE.md`. |
| 9 | `## Roadmap` | yes | `Next`, `Planned`, `Not planned`. Checkboxes. |
| 10 | `## Third-party` | yes | Licenses of what is bundled. |

## Style

- Run the prose through the `humanizer` skill. Use plain hyphens and plain punctuation.
- Do not mention or link any other product the app resembles.
- No real window titles, emails, hostnames or app lists in text or screenshots.
- Commands go in fenced blocks for the shell they run in (`sh`, `powershell`, or both). Paths and flags in backticks.
- Describe what is true now. Planned work lives only in the Roadmap.
- Update the README in the same change as the behavior: the protocol table, the flag table, the features and the roadmap.
