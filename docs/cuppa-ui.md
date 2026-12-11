# Using cuppa-ui

cuppa-ui is a router with no rules of its own. You ask it for any kind of UI work and it hands the job to the design skill that fits. To install it, see [install.md](install.md).

## Who gets the job

When more than one skill fits, the one higher in this order wins: Impeccable, then Emil Kowalski, then Jakub Krehel.

| You ask for | It goes to |
| --- | --- |
| Design, redesign, critique, audit or polish a screen; anything else | Impeccable |
| Build, review, remove or speed up animation; gestures and sheets; feel native on a phone; content that jumps while loading | Emil |
| Accessibility; layout at every width; type and copy; a review of a branch's UI changes; a new palette | Jakub |
| A theme or colours for an app, terminal, editor, chart or doc | a palette guide in `skills/cuppa-ui/palettes/` |

It picks one skill and may suggest one follow-up, such as "polish with Impeccable, then check focus with Jakub". The first time it sends work to Impeccable in a project, it suggests running `/impeccable init` so Impeccable learns the project's palette.

## Palettes

Each palette is a folder with `palette.css` (the colours for each flavor) and `guide.md` (which colour goes where). Catppuccin is the only one so far, and adding another means adding a folder.

## Components

cuppa has no component kit. The design skills shape each app's components, and the palettes supply the colours. Projects that already have kit files from older versions keep them.
