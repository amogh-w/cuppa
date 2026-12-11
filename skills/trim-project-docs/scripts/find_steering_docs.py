#!/usr/bin/env python3
"""Discover markdown files that work as steering/context docs for a coding agent, with line and word counts.

    find_steering_docs.py [ROOT] [--audit]     # default ROOT: current directory

Two tiers of output:
  CERTAIN   -- the file name alone identifies it (CLAUDE.md, AGENTS.md, ...)
  PROBABLE  -- its opening lines address an agent; confirm before trimming

Excludes vendored trees and .git. Gitignored files are skipped except CERTAIN names (CLAUDE.local.md is
gitignored by design). A *.new file from the no-committed-version fallback never matches `.md`, so it is not
audited.

--audit brings the OTHER tier into scope. Trim mode touches steering docs only, because it deletes; audit mode
checks every tracked doc for drift and deletes nothing, so the wider net is safe there and necessary: the
stalest claims found in practice sat in README.md, which trim mode excludes.

Pure standard library, so it runs the same on Windows, macOS and Linux.
"""
import argparse
import os
import subprocess
import sys
from pathlib import Path

from doc_scope import AGENT, CERTAIN, SKIP_DIRS, skipped


def git(args, cwd):
    r = subprocess.run(["git", *args], cwd=cwd, capture_output=True, text=True)
    return r.stdout.splitlines() if r.returncode == 0 else None


def is_doc(path: str) -> bool:
    low = path.lower()
    return low.endswith(".md") or low.split("/")[-1] == ".cursorrules"


def candidates(root: Path):
    """Git's own view of the tree when there is one: tracked plus untracked-but-not-ignored, plus ignored files
    with a CERTAIN name outside vendored trees. Otherwise every markdown file outside SKIP_DIRS."""
    tracked = git(["ls-files", "--cached", "--others", "--exclude-standard"], root)
    if tracked is not None:
        ignored = git(["ls-files", "--others", "--ignored", "--exclude-standard"], root) or []
        extra = [p for p in ignored if CERTAIN.search(p) and not skipped(p)]
        files = sorted({p for p in tracked + extra if is_doc(p)}, key=str.lower)
        return files, "git ls-files (gitignored paths excluded, except CERTAIN names)", True
    files = []
    for dirpath, dirnames, filenames in os.walk(root):
        dirnames[:] = [d for d in dirnames if d not in SKIP_DIRS]
        for name in filenames:
            rel = Path(dirpath, name).relative_to(root).as_posix()
            if is_doc(rel):
                files.append(rel)
    return sorted(files, key=str.lower), "directory walk (not a git repo)", False


def counts(root: Path, rel: str):
    text = (root / rel).read_text(encoding="utf-8", errors="replace")
    return text.count("\n"), len(text.split())


def show(root: Path, rel: str):
    lines, words = counts(root, rel)
    print(f"{lines:6d} lines {words:7d} words  {rel}")


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("root", nargs="?", default=".")
    ap.add_argument("--audit", action="store_true", help="every tracked doc in scope, not just steering docs")
    a = ap.parse_args()
    root = Path(a.root).resolve()

    files, source, in_git = candidates(root)
    certain, probable, other = [], [], []
    for rel in files:
        path = root / rel
        if not path.is_file():
            continue
        if CERTAIN.search(rel):
            certain.append(rel)
        elif AGENT.search(path.read_text(encoding="utf-8", errors="replace")[:2000]):
            probable.append(rel)
        else:
            other.append(rel)

    mode = "audit" if a.audit else "trim"
    print(f"Mode:   {mode}{' - every tracked doc in scope' if a.audit else ' - steering docs only (--audit widens)'}")
    print(f"Source: {source}\n")
    print(f"=== CERTAIN - steering docs by filename ({len(certain)}) ===")
    for rel in certain:
        show(root, rel)
    if not certain:
        print("  (none)")
    print(f"\n=== PROBABLE - opening lines address an agent ({len(probable)}) ===")
    for rel in probable:
        show(root, rel)
    if not probable:
        print("  (none)")
    label = "IN SCOPE (--audit)" if a.audit else "out of scope unless asked"
    print(f"\n=== OTHER markdown - {label} ({len(other)}) ===")
    for rel in other[:40]:
        show(root, rel)
    if len(other) > 40:
        print(f"  ... and {len(other) - 40} more")
    if not other:
        print("  (none)")

    scoped = certain + probable + (other if a.audit else [])
    total = sum(counts(root, rel)[0] for rel in scoped)
    print(f"\nIn-scope total ({mode}): {len(scoped)} files, {total} lines")

    # Files Phase 6 must treat specially: with no committed HEAD version an in-place write has nothing to recover
    # from; with uncommitted changes this run's diff would mix with someone else's work.
    if in_git and scoped:
        committed = set(git(["ls-tree", "-r", "--name-only", "HEAD", "--", *scoped], root) or [])
        changed = set(git(["diff", "--name-only", "--relative", "HEAD", "--", *scoped], root) or [])
        nohead = [f for f in scoped if f not in committed]
        dirty = [f for f in scoped if f in committed and f in changed]
        if nohead:
            print(f"\nNO COMMITTED VERSION ({len(nohead)}) - write these to <file>.new, not in place:")
            for f in nohead:
                print(f"    {f}")
        if dirty:
            print(f"\nUNCOMMITTED CHANGES ({len(dirty)}) - commit or stash first, or this run's")
            print("diff won't be attributable to this run alone:")
            for f in dirty:
                print(f"    {f}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
