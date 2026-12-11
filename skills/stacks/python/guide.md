# Python

How to build with Python, and what earlier projects learned. Advice, not rules. The setup below is a starting default; replace it with what real projects teach.

## Setup

- Manage the project and its virtual environment with [uv](https://docs.astral.sh/uv/) (`uv init`, `uv add <pkg>`, `uv run <cmd>`).
- `init` writes a `pyproject.toml` with ruff and pytest settings; merge it into the one `uv init` makes if both exist.
- Keep the code in a package (`src/<name>/`) and tests in `tests/`.

## Worth running before you ship

```sh
uv run ruff format --check
uv run ruff check
uv run pytest
```

## Entries
