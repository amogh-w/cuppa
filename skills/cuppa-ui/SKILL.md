---
name: cuppa-ui
description: "Entry point for all UI work: picks the right design skill (Impeccable, Emil Kowalski or Jakub Krehel) for building, restyling, reviewing, critiquing, polishing, animating or fixing accessibility of any web app, page, screen or component. Also the home of colour palettes: use when the user mentions a theme, palette, Catppuccin or a flavor (Latte, Frappe, Macchiato, Mocha), for apps, terminals, editors, charts or docs."
---

# cuppa-ui

cuppa-ui routes UI work and has no rules of its own. Pick one skill for the request, hand the work over, and suggest at most one follow-up.

## Priority

When more than one skill fits, the one higher in this order wins: 1. Impeccable, 2. Emil, 3. Jakub.

## Route

| Request | Skill |
| --- | --- |
| Design, redesign, critique, audit or polish a screen, page or component; anything not listed below | `impeccable` |
| Build an animation | Emil `animate` (`animate-expo` for React Native) |
| Review, remove or speed up motion; several things moving together | Emil `review-animations`, `remove-animations`, `animation-performance`, `choreograph` |
| Drag, swipe, sheets, springs; feel native on a phone | Emil `gestures`, `apple-design`, `mobile-native` |
| Content jumping as it loads | Emil `fix-layout-shift` |
| Keyboard, focus, ARIA, screen readers | Jakub `better-accessibility` |
| Layout at every width, from phone to desktop | Jakub `better-layout`, `viewport-audit` |
| Type, copy, labels, errors, empty states | Jakub `better-typography`, `better-writing` |
| Review a branch or diff for interface regressions | Jakub `interface-review` |
| Create or contrast-check a new palette | Jakub `better-colors` |
| Theme, palette or colours for an app, terminal, editor, chart or doc | `palettes/<name>/guide.md` (default `catppuccin`) |

If the project has no `DESIGN.md` yet and the work goes to Impeccable, suggest `/impeccable init` first and name the project's palette guide, so Impeccable takes its colours from there.

## Palettes

Each folder in `palettes/` is one palette, with `palette.css` (values per flavor) and `guide.md` (which colour goes where). A new palette is a new folder.

## Missing skill

If a skill is not installed, give the user `/plugin install impeccable@cuppa`, `emil@cuppa` or `interfaces@cuppa`. Never install it yourself.
