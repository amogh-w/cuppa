# Skill catalog: everything the three design skill sets can do

The complete list of what is available through cuppa-ui, from the skills installed at user scope (Impeccable 4.13.1, Emil 1.0.0, Interfaces by Jakub Krehel 1.26.0). Which one to start with is in `design-skills.md`; who wins when two disagree is there too. This file is only the inventory, so check the install (`/plugin list`) when a name here is missing.

How to call: Impeccable commands go through its single skill (`/impeccable <command> [target]`). Emil and Jakub skills are separate skills with a prefix (`emil:animate`, `interfaces:better-motion`).

Colour is the kit's job (`--ctp-*`, `--accent*`, `--muted`, the semantic inks). In a project that uses colour-only mode (`ui.colourOnly` in `harness.json`) type, shape, layers and motion are the project's own, and these skills decide them.

## Impeccable (`impeccable:impeccable`)

One skill, 24 commands, a detector, and project records. Four modes decide how bold the work is: Persuade, Operate, Read, Experience.

### Build
| Command | What it does |
| --- | --- |
| `craft [feature]` | Deprecated alias for an ordinary new-work request |
| `shape [feature]` | Plan the UX and UI before code |
| `init` (alias `teach`) | Capture durable product context in `PRODUCT.md` |
| `document` | Generate `DESIGN.md` (and its sidecar) from the shipped code |
| `extract [target]` | Pull reusable tokens and components into the design system |

### Evaluate
| Command | What it does |
| --- | --- |
| `critique [target]` | UX design review with heuristic scoring (a design review and a detector pass, run in isolation) |
| `audit [target]` | Technical quality: accessibility, performance, responsive (native variant for iOS and Android) |

### Refine
| Command | What it does |
| --- | --- |
| `polish [target]` | Final quality pass before shipping |
| `bolder [target]` | Amplify safe or bland designs |
| `quieter [target]` | Tone down aggressive or overstimulating designs |
| `distill [target]` | Strip to the essence, remove complexity |
| `harden [target]` | Production-ready: errors, i18n, edge cases |
| `onboard [target]` | First-run flows, empty states, activation |

### Enhance
| Command | What it does |
| --- | --- |
| `animate [target]` | Purposeful animation |
| `colorize [target]` | Strategic colour for monochrome UIs |
| `typeset [target]` | Typography hierarchy and fonts |
| `layout [target]` | Spacing, rhythm, visual hierarchy |
| `delight [target]` | Personality and memorable touches |
| `overdrive [target]` | Push past conventional limits |

### Fix
| Command | What it does |
| --- | --- |
| `clarify [target]` | UX copy, labels, error messages |
| `adapt [target]` | Adapt to other devices and screen sizes (native variant) |
| `optimize [target]` | Diagnose and fix UI performance |

### Iterate
| Command | What it does |
| --- | --- |
| `live` | Visual variant mode: pick elements in the browser and iterate on alternatives |
| `generate [n] [action] [element]` | Variants of a named element to choose from in the live browser |

### Tooling and records
- `impeccable context`: loads `PRODUCT.md`, `DESIGN.md`, the surface brief and platform guidance (once per session).
- `impeccable detect [--json] <path>`: the anti-pattern detector for source and rendered pages (`npx impeccable detect src/`).
- `impeccable shot <page> [--viewport WxH,...] [--full] [--out dir]`: screenshots at the sizes a surface ships at; `first-viewport` captures the first screen.
- `concept-seed`: deals design directions for a redesign (`--scope`, `--mode`, `--reroll`, `--replace-world`).
- `serve-question`: a decision page in the browser for choices (`--start`, `--update`, `--wait`).
- `pin` / `unpin <command>`: makes a standalone `/<command>` shortcut.
- `hooks <on|off|status|ignore-rule|ignore-file|ignore-value|reset>`: runs the detector after UI edits.
- `doctor`: reports and repairs drift in the project's Impeccable files.
- `foundations [id]`: a roadmap of product basics (secrets, 404 page, icons, CI and more).
- Files it keeps: `PRODUCT.md`, `DESIGN.md`, `.impeccable/design.json`, `.impeccable/surfaces/*.md` (direction contracts).
- Agents: `impeccable-finish-reviewer` (reviews a finished build against its contract), `impeccable-documenter` (writes `DESIGN.md`), `impeccable-motion-reviewer` (captured motion), `impeccable-asset-producer` (raster assets from approved mocks), `impeccable-manual-edit-applier` (live copy edits).

## Emil Kowalski (`emil:*`, 17 skills)

Animation craft, plus the polish details around it.

| Skill | What it does |
| --- | --- |
| `emil-design-eng` | Emil's design-engineering philosophy: press and hover states, popover origin, tooltip timing, transitions vs keyframes, clip-path, drag details. The default when nothing narrower fits |
| `animate` | Build an animation from scratch in the right order: whether, purpose, tool, properties, curve and duration, interruption, exit |
| `animate-expo` | The same for React Native and Expo (Reanimated, Gesture Handler, haptics) |
| `choreograph` | Coordinate several elements: stagger, sequence, crossfade, hero entrance, what moves and what stays |
| `gestures` | Drag, swipe, sheets, drag-to-reorder, pull-to-refresh, hold-to-confirm; 1:1 finger tracking and interruptible |
| `interrupt-ui` | Find animations that jump, restart or ignore clicks when interrupted, and fix them |
| `animation-performance` | Keep motion inside the frame budget: composite-only properties, CSS vs JS, `will-change` |
| `fix-layout-shift` | Find and fix every layout shift (loading, fonts, images, number width), with before/after video |
| `find-animation-opportunities` | Read-only: where motion is missing and worth adding, with exact values |
| `improve-animations` | Audit a whole codebase's motion and write plans other agents can execute |
| `remove-animations` | Find motion the interface does not need and remove it |
| `animation-vocabulary` | Turns "the bouncy thing when a popover opens" into the exact term |
| `apple-design` | Apple's interface and motion approach for the web: springs, momentum, materials, typography, restraint |
| `mobile-native` | Make a web app feel native on a phone: tap flash, 100vh, input zoom, pull-to-refresh, safe areas, real-device testing |
| `break-ui` | Feed worst-case data (long names, empty, huge, non-Latin) with a demo toggle and report what breaks |
| `ask-sonner` | Guide to the Sonner toast library for React |
| `write-swift` | Modern Swift: value types, Swift 6 concurrency, protocols, testing |

`review-animations` (a review of one diff or component's motion) is named in several descriptions above; it is not in the installed list, so check `/plugin list` before relying on it.

## Jakub Krehel (`interfaces:*`, 9 skills)

Review and detail work, strongest on accessibility, copy and every viewport width.

| Skill | What it does |
| --- | --- |
| `better-interface` | Reviews a screen, flow or whole interface across accessibility, layout, writing, typography, colour, polish and motion; one ranked report |
| `better-accessibility` | Keyboard and focus, ARIA, accessible names, forms, announcements, motion and zoom against WCAG 2.2 |
| `better-layout` | Grouping, alignment, reading order, responsive structure, room for translated text |
| `better-motion` | What should animate and how: exact duration, easing, scale and distance; recipes for enter, exit, icon swap, shared layout, drag |
| `better-typography` | Type scale, spacing, font features, wrapping, truncation, punctuation |
| `better-ui` | Surfaces and icons: border radius, optical alignment, shadows, icon states |
| `better-writing` | Interface copy: labels, errors, empty states, confirmations |
| `better-colors` | Palettes, semantic tokens, format conversion, contrast checks. **Skip in cuppa projects**: the Catppuccin palette and the kit's inks decide colour |
| `build-design` | Build UI from a Figma file or design image using the project's tokens and components |

## Overlap, so you pick one

| Job | First choice | Also covers it |
| --- | --- | --- |
| Overall review of a screen | `impeccable critique` | `interfaces:better-interface` |
| Accessibility | `interfaces:better-accessibility` | `impeccable audit` |
| Animation: build | `emil:animate` | `impeccable animate`, `interfaces:better-motion` |
| Animation: review | `emil:interrupt-ui`, `emil:improve-animations` | `impeccable-motion-reviewer`, `interfaces:better-motion` |
| Worst-case data | `emil:break-ui` | `impeccable harden` |
| Typography | `impeccable typeset` | `interfaces:better-typography` |
| Layout and spacing | `impeccable layout` | `interfaces:better-layout` |
| Copy | `impeccable clarify` | `interfaces:better-writing` |
| Radii, shadows, icons | `interfaces:better-ui` | `impeccable polish` |
| Phone feel | `emil:mobile-native` | `impeccable adapt` |
| Redesign from scratch | `impeccable` (new-work, then `document`) | none |
| Detector | `impeccable detect` | none |

Where two disagree, `design-skills.md` already settled it: Impeccable (124.8k stars) wins, then Emil (64.4k), then Jakub (13.9k); the kit's tokens win over all three for colour.
