# Design skills: cuppa-ui is the entry point, they do the heavy lifting

cuppa-ui is deliberately small: tokens, base components, theme switcher, one motion scale. Critique, polish, animation craft, accessibility and layout review are the job of three public skill sets. cuppa-ui says when to call each and which one wins when two disagree; it does not repeat what they teach.

| Skill set | Stars (checked 2026-12-10) | Use it for |
| --- | --- | --- |
| **Impeccable** (`pbakaus/impeccable`) | 124.8k | Design critique, audit and polish; the "slop" detector |
| **Emil Kowalski** (`emilkowalski/skills`) | 64.4k | Animation craft and review; the numbers Impeccable leaves open |
| **Jakub Krehel** (`jakubkrehel/skills`) | 13.9k | Details the others skip: accessibility, overlays, image edges, every viewport width |

cuppa needs no other animation skill: the kit is CSS-only. If the Motion library's plugin is installed for other work, its skills never set a value here (in particular, no `motion:css-spring` bounces).

## Install (only when the user asks; never install for them)

They run third-party code, and Impeccable also offers hooks that run on every UI edit. If one is missing, say so and give the command.

- Impeccable: `/plugin marketplace add pbakaus/impeccable`, then `/plugin install impeccable@impeccable`. Then `/impeccable init`. Leave its hooks off until `npx impeccable detect src/` has been run once by hand.
- Emil: `/plugin marketplace add emilkowalski/skills`, then `/plugin install emil@emilkowalski`.
- Jakub: `/plugin marketplace add jakubkrehel/skills`, then `/plugin install interfaces@interfaces`. Skip `better-colors`.

Install them at user scope (the default) so they work in every project; use project scope only to keep one out of projects that do not use cuppa-ui. Check with `/plugin list`; the full inventory is in `skill-catalog.md`.

## Who decides what

1. **The kit's tokens win**: colour (Catppuccin roles), radius (`--r-ctl|card|sheet`), type (`t-*`), layers, the motion scale in `motion.md`. A finding that asks for another colour, radius, font, duration or easing is not applied.
1b. **Colour-only mode.** A project may set `ui.colourOnly: true` in `harness.json` when its owner wants the kit for colour alone (Catppuccin roles, flavors, accent, the theme switcher, storage keys, icons). Then type, shape, layers and motion are the project's own: it may bundle a local font, use its own radii and scale, and write its own motion, and `harness lint` skips the motion, radius, type and surface rules for it. Colour, theme, storage and icon rules still apply. Local Scan works this way.
2. **Everything else, the skills decide.** Apply their findings in the project, written with kit tokens and classes (for example Jakub's image outline as `outline: 1px solid color-mix(in srgb, var(--ctp-text) 10%, transparent)`). Only a fix every app needs moves into `kit.css`.
3. **The resolved rows below are fixed decisions.** A new disagreement goes to the higher star count (Impeccable, then Emil, then Jakub) and is added as a row; re-checking stars never reopens an old one.

## Resolved disagreements

| Topic | Impeccable | Emil | Jakub | Kit uses |
| --- | --- | --- | --- | --- |
| Easing | `cubic-bezier(.16,1,.3,1)` | `(.23,1,.32,1)` | `(.2,0,0,1)` | **Impeccable's** (`--ease`) |
| Bounce, overshoot | discouraged | allowed, rarely | never | **none** |
| Press scale | silent | .97 | .96 | **.97** |
| Stagger | cap the total | 30-80ms | 100ms | **60ms**, 6 items |
| Entry scale | silent | .9-.97, never 0 | .96-.99 | **.94 and up** |
| Animated properties | transform, opacity, sometimes blur | transform, opacity | named, never `all` | **transform and opacity** |
| Colour | defers to tokens | no opinion | `oklch` ramps | **Catppuccin tokens** |

All three agree on: exits faster than entrances, hover only on devices that hover, reduced motion keeps opacity. `motion.md` holds the resulting numbers.

## When to call what

| Situation | Call |
| --- | --- |
| Building a screen | Kit classes first (`SKILL.md`), no design skill yet |
| First time in a project | `/impeccable init`, then `/impeccable document` so `DESIGN.md` lists the kit's tokens |
| Look-and-feel review of a screen or PR | `/impeccable critique`, then `/impeccable audit` |
| Final pass | `/impeccable polish`, then `checklist.md` |
| Add or review an animation | `emil:animate`, `emil:interrupt-ui`, `emil:improve-animations`, with `motion.md`'s values |
| Worst-case data, empty states | `emil:break-ui`, `impeccable harden` |
| Accessibility | `interfaces:better-accessibility` |
| Responsive breaks | `impeccable adapt`, `interfaces:better-layout` |
| Small visual details | `interfaces:better-ui` |
| One ranked review of everything | `interfaces:better-interface` |

The full inventory of every command and skill is in `skill-catalog.md`.

## How the entry point holds

Claude Code does not force a request through cuppa-ui: an installed skill answers whenever its description matches. So each project's `CLAUDE.md` says that UI work starts with `cuppa:cuppa-ui` (the `harness init` template writes it), and `harness lint` fails the project on token and motion violations whatever skill wrote the code. Impeccable's detector (`npx impeccable detect src/`) covers taste and runs alongside the lint.
