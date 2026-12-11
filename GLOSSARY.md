# cuppa

The shared code and learnings behind the owner's apps: the cuppa-ui router, shared modules, the harness that syncs them, and the playbook.

## Design

**Router**:
cuppa-ui's role: it takes a UI request and hands it to exactly one **Design skill**, optionally suggesting one follow-up. It holds no rules of its own.
_Avoid_: kit, design system, harness

**Design skill**:
One of the three outside skill sets the **Router** chooses between, in **Priority** order: Impeccable, Emil Kowalski, Jakub Krehel.
_Avoid_: UI skill, plugin

**Priority**:
The fixed order that settles which **Design skill** handles a request when more than one fits: Impeccable, then Emil, then Jakub.
_Avoid_: ranking, star order

## Colour

**Palette**:
A complete, pluggable colour set (Catppuccin is the first; more will be added). Each project uses exactly one.
_Avoid_: theme, colour scheme, colours

**Flavor**:
One light or dark variant inside a **Palette** (Catppuccin's Latte, Frappé, Macchiato, Mocha).
_Avoid_: theme, mode, variant

**Role**:
A named job a colour does on screen (`base`, `text`, `surface0`). A **Palette**'s guide says which of its colours fills each role.
_Avoid_: token, swatch

**Accent**:
The colour the user picks to highlight interactive elements, one per screen.
_Avoid_: primary, brand colour
