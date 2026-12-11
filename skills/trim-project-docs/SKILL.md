---
name: trim-project-docs
description: This skill should be used when the user asks to "trim project docs", "audit my CLAUDE.md", "clean up steering files", "my CLAUDE.md is too long", "de-duplicate AGENTS.md", "prune context docs", "check my docs for drift", "are my docs stale", "do my docs still match the code", "check for broken links in my docs", or wants markdown steering/context documentation for coding agents reviewed for staleness, duplication, contradictions, and content recoverable by reading the code. Runs in one of two modes, trim (deletes, steering docs only, planned in plan mode first and written only after an explicit mode switch) or audit (repo-wide drift check that corrects claims in place).
---

# Trim Project Docs

Audit and trim the markdown files that steer a coding agent (`CLAUDE.md`, `AGENTS.md` and per-directory context docs) so they carry only what cannot be recovered by reading the code.

Steering docs decay in a predictable way: they collect narrative, restate what functions already say, and describe files deleted two refactors ago. Every stale line costs context in every session and can mislead. This skill finds that content, proposes a tighter rewrite, and measures what was removed.

Two rules override any conflicting instinct:

1. In trim mode, no file is written while plan mode is active (see "Mode discipline").
2. Non-recoverable knowledge is never deleted (see "The keeper test").

This skill decides what an existing doc should still say. Writing a new agent doc or skill from scratch belongs to `writing-for-agents`. After this skill writes, run the `humanizer` skill on any prose that survived; terse imperative bullets are already fine.

## Running the scripts

The scripts live in this skill's folder and use only the Python standard library. Run them with the project's repo root as the working directory, the same way on every OS:

```bash
uv run --no-project python "${CLAUDE_SKILL_DIR}/scripts/<script>.py" [args]
```

## Pick a mode first

| | trim | audit |
|---|---|---|
| Asked as | "trim the docs", "CLAUDE.md is too long", "de-duplicate" | "check for drift", "are my docs stale", "do the docs match the code" |
| Scope | steering docs only | every tracked doc, README and all |
| Flags applied | all nine | `CONTRADICTION` `PHANTOM` `CROSSREF` `OVERTAKEN` `SELF-REFERENTIAL`, plus links and counts |
| Deletes | yes, that is the point | no; corrects claims where they stand |
| Plan mode | required (Phase 0 and Phase 5) | not used; review is `git diff` afterwards |
| Discovery | `find_steering_docs.py` | `find_steering_docs.py --audit` |

Both modes run the same phases, except that audit skips plan mode. Say which mode is running before Phase 1. When the request is ambiguous, ask, because one mode deletes.

Audit is the cheaper and more frequent job, since drift builds up all the time, while a doc only needs trimming once it has grown. The stalest claims usually sit in files trim mode excludes: one sweep found 22 dead dates in a root `README.md` that the trim scope never looked at.

## Workflow

### Phase 0: Enter plan mode (trim only)

In trim mode, enter plan mode before reading anything, using `EnterPlanMode` if the session is not already in it. The analysis happens entirely in plan mode. If plan mode cannot be entered, say so and stop instead of moving on to edits. Audit mode skips this phase.

### Phase 1: Discover the steering docs

Run `find_steering_docs.py` (add `--audit` in audit mode). It lists candidates with line and word counts, skips vendored trees and `.git`, and names two kinds of in-scope file that Phase 6 handles differently: files with no committed version (untracked, gitignored, or never committed) and files with uncommitted changes. Keep the full in-scope list it prints, because Phase 7 passes it to `trimstate.py`.

In scope by default:

- `CLAUDE.md` and `CLAUDE.local.md` at any depth (`CLAUDE.local.md` is found even when gitignored, as it usually is)
- `AGENTS.md`, `GEMINI.md`, `.cursorrules`, `.github/copilot-instructions.md`
- `.claude/` docs, and any markdown whose opening lines address an agent ("instructions for Claude", "when working in this directory", "read this before")

Out of scope unless the user asks: `README.md` written for humans, changelogs, blog posts, ADRs, licence files, upstream vendored docs.

`README.md` is the ambiguous case. Include it only when it carries agent-facing conventions (build commands, "always run X before Y"); prose for human newcomers stays out of scope. State the call made for each README.

### Phase 2: Classify every line

Run the two mechanical checks first. They are deterministic and cost nothing:

```bash
uv run --no-project python "${CLAUDE_SKILL_DIR}/scripts/check_links.py"            # every link and heading anchor
uv run --no-project python "${CLAUDE_SKILL_DIR}/scripts/find_self_referential.py"  # revision-history noise
```

Then reproduce every count a doc asserts ("27 repos", "44 leaves") against the data it claims to summarise. Numbers in prose drift silently because nothing recomputes them.

Then read each in-scope file in full, and consult `references/classification.md` for the nine flags, their tests, and cut and keep examples:

| Flag | What it catches |
|---|---|
| `RECOVERABLE` | Restates what the code plainly says |
| `NARRATIVE` | History or rationale that no longer changes behaviour |
| `CONTRADICTION` | Disagrees with another doc or with the code |
| `PHANTOM` | Names a file, symbol, command, or flag that no longer exists |
| `DUPLICATE` | Same convention stated in several files |
| `OVERTAKEN` | A deferral or TODO the world has moved past |
| `CROSSREF` | Asserts another file's *state*, which has since changed |
| `SELF-REFERENTIAL` | The doc narrating its own revision history |
| `KEEP` | Non-recoverable; see the keeper test below |

Five of these need verification, not judgement:

- `PHANTOM`: confirm that every path, command, function, flag and config key a doc names exists. Never flag on suspicion. Grep for it, and resolve a path against every plausible root before calling it missing.
- `CONTRADICTION`: settle which side is true from the code, not from which doc sounds more confident.
- `OVERTAKEN`: re-run the claim. Most deferrals survive this; report how many were tested and how many were stale.
- `CROSSREF`: read the other file.
- `SELF-REFERENTIAL`: decide whether the sentence is about the document's wording or the code's behaviour. A comment explaining why an implementation has its shape is a keeper even when it opens with "an earlier version"; a doc narrating its own correction is not.

`references/classification.md` ends with a section on false positives. Read it before reporting anything. Four traps recur: paths stated relative to a package rather than the repo root, counts with no stated unit, regexes that take the first match where the last is current, and unanchored patterns that match inside longer words. A check that yields more false positives than findings is broken; fix it before reporting from it.

### Phase 3: Draft the rewrites

For each flagged file, write the full replacement text, not a description of it:

- Turn prose into terse imperative bullets. "We decided that contributors should always run the formatter before committing, because CI will otherwise fail" becomes "Run `fmt` before committing; CI fails otherwise."
- Delete `RECOVERABLE` and `NARRATIVE` content outright.
- Resolve a `CONTRADICTION` by checking the code and keeping the true statement. If the code is ambiguous, keep both with a `TODO:` that names the conflict, instead of silently picking one.
- Delete `PHANTOM` lines.
- Move `DUPLICATE` conventions up to the root file and remove the copies.
- Close an `OVERTAKEN` TODO by citing the source that answered it, never by asserting the answer. If no such record exists, the TODO stays.
- Delete an `OVERTAKEN` note about a defect that is now fixed, keeping the durable fact.
- Point a `CROSSREF` at what is true now, or delete it. Prefer describing the requirement over the other file's current state.
- Reframe `SELF-REFERENTIAL` text forward instead of only deleting it. "An earlier version said X, which was wrong" usually wraps a real trap. Keep the trap and drop the autobiography: "X looks true because Y; here is how to tell them apart." The measurement, the warning and the instruction survive; the first person and the timeline go.
- Carry every `KEEP` through word for word unless it can be shortened without losing the failure mode it names.

Keep the heading structure where it still fits the content. Do not invent sections the original did not have.

### Phase 4: Recommend a tier structure

Consult `references/tiering.md`. In short, project-wide conventions, build and test commands, and the architecture overview belong in the root file. Rules that only matter inside one subsystem belong in a nested file there, where they load only in that context. Propose specific moves, naming source and destination.

### Phase 4b: Offer a check script when a class recurs

When a kind of finding can be checked by a machine and has three or more instances, offer the user a repo-specific check script alongside the fixes. It is an option for the project, never added without the user's yes. Fixing makes a class of error false once; a check stops it from coming back.

The case that shows why: one repo stored a verification date in a manifest field, in 25 guide files and in a root README table. The guide copies and the README copies had drifted independently from the same source, 23 and 22 lines wrong respectively. Syncing 45 lines fixed it for a day; a 90-line `check_guides.py` fixed the class.

If the user wants one:

- Name it for what it guards (`check_guides.py`, not `validate.py`).
- Model it on a check the repo already has, so it fits the local style.
- Cover only classes with a machine-readable source of truth. Prose judgement cannot be checked by a script.
- Prove it fails: break one instance, watch it exit non-zero, restore. Without that, "it works" is an assumption.
- Say how to run it, and offer it for CI or a pre-commit hook.

Do not offer one for a one-off. Three instances is the floor, because below that the script costs more than the drift.

### Phase 5: Present the plan and hand back control (trim only)

Present the plan with `ExitPlanMode`. It must contain:

- Every file to be touched, with its current line and word count
- Per file: what is removed, merged, moved or kept, with counts per flag
- At least two before and after excerpts of real content from this repo
- The tier-structure moves
- The projected savings in lines and approximate tokens
- Any `KEEP` lines that looked cuttable but were kept, with the reason

End the plan with this line, word for word:

> **Switch out of plan mode into auto/act mode before approving. No file will be written until the mode has actually changed — approval alone is not enough.**

Audit mode skips this phase and goes straight to Phase 6, under the same write rules.

### Phase 6: Write

In trim mode, write only after the mode has actually changed. Audit mode writes directly.

Write in place by default, with `Edit` or `Write`. Git is the record of what changed: a file with a committed `HEAD` version gets a reviewable `git diff` and a `git restore` undo for free.

That default needs a committed version to fall back on. For any file without one, write `<original>.new` beside it and leave the original untouched. This covers:

- a repo with no `.git` at all (`git rev-parse --is-inside-work-tree` fails)
- an untracked file, a gitignored one such as `CLAUDE.local.md`, or one staged but never committed (Phase 1 lists these under "NO COMMITTED VERSION")

Say why for each such file: an in-place edit would destroy the only copy, because there is no `git show HEAD:<file>` to recover it from.

An in-place write also assumes the file was clean beforehand; Phase 1 lists any with "UNCOMMITTED CHANGES". Writing on top of one would mix this run's edits with someone else's uncommitted work, and `git diff` could no longer tell them apart. If a file comes in dirty, say so and ask whether to go ahead, stash first, or skip it. Both rules apply in audit mode too.

Do not snapshot yet, because Phase 7's sweep may edit more files. Keep track of the lines kept despite looking cuttable and the deferrals re-tested and found still true; Phase 7 records them.

### Phase 7: Sweep back-references, then report

Before reporting anything, grep the repo for references to what was just deleted. Deleting is what creates `CROSSREF` breakage, and the deleting pass is the one least likely to look for it. Search for removed section headings, removed file names and any distinctive phrase from the deleted text, then re-run `check_links.py`.

Do not skip this. One trim removed a 639-line section and left three other documents describing it in the present tense; a separate sweep found all three later.

Then produce a summary table: file, lines before, lines after, lines removed, approximate tokens saved, and a one-line note on what was merged or deleted. Total the savings. List every file examined and left unchanged, so a re-run knows what was already clean.

Report three things that are easy to leave out and make the rest credible:

- candidates checked and discarded, with the reason (the false positives)
- deferrals re-tested and still true, which are findings, not omissions
- `KEEP` lines that looked cuttable, with why they stayed

Run `trimstate.py report <in-scope paths>` for the before and after savings table, passing the full list Phase 1 printed. For an in-place edit it diffs the committed `HEAD` version against the working tree (which is why Phase 1 needs the file clean beforehand). For a `.new` file it diffs the original against the `.new`. An untracked doc with no `.new` shows as "(untracked, no prior version)".

Point the user at `git diff` to review in-place edits. List every `.new` file by path in the summary, with `diff -u <doc> <doc>.new` to review it and `mv <doc>.new <doc>` to apply it. Applying, `git add` and `git commit` are the user's to run, not this skill's.

Once the sweep's edits are done, record the run:

```bash
uv run --no-project python "${CLAUDE_SKILL_DIR}/scripts/trimstate.py" snapshot \
  --keep "<line kept despite looking cuttable>" \
  --verified "<deferral re-tested and still true>" \
  --note "<one-line summary>" <in-scope paths>
```

Pass one `--keep` per `KEEP` line reported above and one `--verified` per deferral re-tested in Phases 2 and 3. These flags stop the next run from proposing the same cuts again; a snapshot without them records hashes only. The state goes to `.trim-project-docs.json` at the repo root. Commit it with the docs, so the next run on any machine skips what was already settled.

Last, two offers, never actions taken on your own:

- Run the `humanizer` skill on prose that survived the trim.
- If the run taught something general, not specific to this project (for example "dates copied into many files drift apart"), offer to record it with `cuppa.mjs learn --topic "Project docs" --about "Keeping steering and project docs accurate" --title "<fact>" --detail "<text>"`. `learn` refuses an entry that names one of the user's projects; write it as a general fact.

## Mode discipline

Plan mode is required in trim mode because this skill deletes things. The failure to avoid is writing on the strength of an approving phrase while still in plan mode.

- Never call `Write` or `Edit` while plan mode is active, whatever the user says. "Looks good", "yes do it" and "approved" are not mode switches.
- If a write is refused, stop. Do not retry, and do not route around it with a shell command. Report that the mode has not changed, and wait.
- The plan carries the mode-switch line from Phase 5 word for word, so the requirement shows in the approval screen and not only in chat.

## The keeper test

Before deleting any line, ask: could a competent engineer with full repo access work this out by reading the code in about two minutes?

If not, it stays, even at full-sentence length and even if it reads like narrative.

Always keep:

- Failure modes and their causes ("don't use library X here, it breaks under Y")
- Version pins with the reason for the pin
- Environment and toolchain gotchas that no file records
- External constraints: licence terms, API quotas, security and legal rules
- Non-obvious ordering requirements ("run A before B or the cache goes stale")
- Anything whose removal would let someone bring back a fixed bug

The tell is a *because* that names a real failure. "We use pytest because it's nice" is narrative. "Use pytest, not unittest; the async fixtures deadlock under unittest" is a keeper. When genuinely unsure, keep it and note the doubt in the report.

## Running it again

The skill is safe to re-run; docs drift again.

- Writes land directly in the tracked file, so a second run's discovery sees ordinary file content. The one leftover is a `<doc>.new` for a file with no committed version; discovery never matches it, and `trimstate.py status` lists any still unapplied.
- `trimstate.py snapshot` records a content hash per file plus the keeper decisions. `trimstate.py status` then reports which files changed since the last trim, so a re-run concentrates on drift instead of arguing settled calls again.
- Flagging a line previously marked `KEEP` again needs a reason the state file does not already answer. Do not propose the same cut twice.
- `snapshot --verified "<line>"` records a deferral re-tested and found still true. `status` lists these apart from `KEEP`, because they expire differently: a keeper stays a keeper, while a verified deferral becomes `OVERTAKEN` once the thing it defers gets built. Re-test one only when that has happened.
- Files that are already terse are reported as unchanged, not rewritten for the sake of it. A trim that removes nothing is a valid outcome; say so plainly.

## Files in this skill

- `references/classification.md`: the nine flags with their tests and cut and keep examples, ending with the section on false positives
- `references/tiering.md`: root versus nested placement, with a worked layout
- `scripts/find_steering_docs.py`: discovery; `--audit` widens the scope from steering docs to every tracked doc
- `scripts/doc_scope.py`: the skip-folder list, the steering-doc file names and the agent phrases, shared by every script
- `scripts/check_links.py`: every markdown link and heading anchor; exits non-zero on a real break and skips template scaffolding
- `scripts/find_self_referential.py`: prose where a doc narrates its own revision history. Advisory by default (`--strict` makes it exit non-zero); hits in code are listed separately, because a comment explaining an implementation is a keeper
- `scripts/trimstate.py`: `snapshot`, `status` and `report` for re-runs and savings; takes the in-scope paths from discovery, and `--keep` and `--verified` record decisions
