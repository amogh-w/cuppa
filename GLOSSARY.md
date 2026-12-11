# cuppa

Guidance for building the owner's apps in any stack: the cuppa-ui router, the stack guides, the shared modules and the playbook.

## Design

**Router**:
cuppa-ui's role: it takes a UI request and hands it to exactly one **Design skill**, optionally suggesting one follow-up. It holds no rules of its own.
_Avoid_: kit, design system

**Design skill**:
One of the three outside skill sets the **Router** chooses between, in **Priority** order: Impeccable, Emil Kowalski, Jakub Krehel.
_Avoid_: UI skill, plugin

**Priority**:
The fixed order that settles which **Design skill** handles a request when more than one fits: Impeccable, then Emil, then Jakub.
_Avoid_: ranking, star order

## Building

**Stack**:
The language and tooling a project is built with (`rust`, `python`, `web`). A project can have several. Each **Stack** has a guide that says how to build with it and what was learned doing so.
_Avoid_: language, framework, tech

**Guide**:
Advice Claude follows while building: what to do, in what order, and what to run. Nothing in cuppa gates or fails a project.
_Avoid_: rule, check, gate, lint

**Project list**:
The git-ignored record, on one machine, of which projects use cuppa. It never leaves that machine; learnings from those projects do, without their names.
_Avoid_: inventory, project index

**Topic**:
A playbook file of learnings that apply to any **Stack** (security, reverse engineering, Windows, phone remote apps). Learnings about one stack go in that stack's guide instead.
_Avoid_: category, area

## Colour

**Palette**:
A complete colour set that can be swapped for another (Catppuccin so far). Each project uses exactly one.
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
