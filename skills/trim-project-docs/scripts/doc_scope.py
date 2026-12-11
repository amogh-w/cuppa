"""What counts as a steering doc, shared by every script in this skill so the lists exist once."""
import re

# Folders that never hold a project's own docs (vendored or generated trees).
SKIP_DIRS = {".git", "node_modules", ".venv", "venv", "vendor", "target",
             "dist", "build", "__pycache__", ".next", ".tox", "site-packages"}

# File names that are steering docs by definition. Matched case-insensitively against a "/" path.
CERTAIN = re.compile(
    r"(^|/)(CLAUDE(\.local)?\.md|AGENTS\.md|\.cursorrules"
    r"|copilot-instructions\.md|GEMINI\.md)$", re.IGNORECASE)

# Phrases in a doc's opening lines that mark it as written for an agent rather than a human reader.
AGENT = re.compile(
    r"instructions for (claude|the agent|coding agent)|notes for claude|when working (in|on) this"
    r"|read this before|guidance (for|to) claude|for claude code|agent instructions|^you are ",
    re.IGNORECASE | re.MULTILINE)


def skipped(path: str) -> bool:
    """True when any folder in the "/" path is one of SKIP_DIRS."""
    return any(part in SKIP_DIRS for part in path.split("/")[:-1])
