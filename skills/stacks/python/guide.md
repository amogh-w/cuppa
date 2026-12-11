# Python

How to build with Python and what earlier projects learned, as advice to follow where it fits. The setup below is a starting default, to be replaced by what real projects teach.

## Setup

- Manage the project and its virtual environment with [uv](https://docs.astral.sh/uv/) (`uv init`, `uv add <pkg>`, `uv run <cmd>`).
- `init` writes a `pyproject.toml` with ruff and pytest settings. If `uv init` also made one, merge the two.
- Keep the code in a package (`src/<name>/`) and tests in `tests/`.

## Worth running before you ship

```sh
uv run ruff format --check
uv run ruff check
uv run pytest
```

## Entries
