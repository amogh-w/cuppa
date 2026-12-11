# Using cuppa-ui

cuppa-ui is a router. You talk to it about any UI work, and it hands the job to the right design skill. It has no rules of its own. Install first: [install.md](install.md).

## Who gets the job

When more than one skill fits, the higher one wins: **1. Impeccable, 2. Emil Kowalski, 3. Jakub Krehel.**

| You ask for | It goes to |
| --- | --- |
| Design, redesign, critique, audit or polish a screen; anything else | Impeccable |
| Build, review, remove or speed up animation; gestures and sheets; feel native on a phone; content that jumps while loading | Emil |
| Accessibility; layout at every width; type and copy; a review of a branch's UI changes; a new palette | Jakub |
| A theme or colours for an app, terminal, editor, chart or doc | a palette guide in `skills/cuppa-ui/palettes/` |

It picks one skill and may suggest one follow-up, for example "polish with Impeccable, then check focus with Jakub". The first time Impeccable works in a project, it suggests `/impeccable init`, so Impeccable learns the project's palette.

## Palettes

Catppuccin is the first. Each palette is a folder with `palette.css` (the colours for each flavor) and `guide.md` (which colour goes where). More palettes are added as folders.

## The UI kit

The Tailwind kit that apps used to get from cuppa-ui now lives in `shared/ui-kit` and is synced by the harness like any shared code. Its docs are in `shared/ui-kit/docs/`.
