# Motion

Motion in this kit is quick and decelerating, with no bounce. It confirms an action or shows where something came from; it never decorates. Where the three design skills disagree on a number, `design-skills.md` says which wins; the numbers on this page are the result.

## Rules

This page is the only authority for motion. Project docs link here and never restate the numbers. `harness.mjs lint` enforces them in every project.

- Animate only `transform` and `opacity`. Never animate width, height, top, left, blur, filter or box-shadow. For a bar that grows, scale a full-width element (`transform: scaleX()` with `transform-origin: left`); for a ring that appears, fade an outline or a pseudo-element.
- One easing curve for movement: `cubic-bezier(.16,1,.3,1)` (exponential ease-out, from Impeccable). Utility: `ease-spring` (the old name, kept so projects do not break). Token: `var(--ease)`. No bounce, elastic or overshoot anywhere. Do not write another `cubic-bezier(...)`, `ease-in` or `ease-out`. Progress that follows real time may use `linear`.
- Three durations, nothing else: 150ms for taps and color changes; 200ms for the opacity half of a combined fade; 260-500ms for movement (sheets, modals, lists, toasts, page changes). A looping animation (`infinite`) sets its own period.
- Press feedback: scale to .97 on `:active` (built into `btn`, `chip`, `card-tap`; the value is Emil Kowalski's, Impeccable gives none).
- Exits are faster than entrances: a thing that leaves uses 150-200ms, never the 260-500ms it took to arrive. The kit's modal, alert, sheet, toast and drag-to-dismiss already do this (the long transition sits on `[open]`, the short one on the closed state).
- Nothing enters from `scale(0)`: start at .94 or higher together with opacity 0, and never overshoot past 1 (the lint flags both in `@keyframes`, `@starting-style`, `--modal-from` and `starting:scale-*`). Popovers and menus grow from the point of their trigger (`transform-origin`), modals stay centred.
- Hover effects live under `@media (hover: hover)`, so touch screens never stick in a hover state. A hover never moves the element's own hit area.
- Stagger is 60ms per item, at most 6 items, and never delays input.
- These rules bind project code. A few kit internals measure a position at runtime and move it with `left`/`width` (`.seg .thumb`); do not copy that pattern.
- Looping animation is allowed only for loaders (`spin-*`, `spin-dots`, `skel`, `bar-indet`). A status dot does not pulse (Impeccable's detector flags `pulsing-dot`): change its colour instead. The lint fails `animate-pulse`, `animate-ping` and `animate-bounce`.
- Reduced motion is handled globally in `kit.css`: animations and transitions collapse to near-zero when the OS asks for it. Do not add per-component opt-outs, and do not depend on an animation finishing to make state correct.

## What is built in

| Behavior | Where |
| --- | --- |
| press scale (.97, `--press`) | `btn`, `chip`, `card-tap` |
| switch knob slide and stretch | `switch` |
| segmented thumb slide | `seg` (`ui.js` positions it) |
| modal scale-in, alert pop, sheet slide-up, backdrop fade | `modal`, `alert-center`, `sheet` (use `@starting-style`, no JS) |
| menu pop | `menu` |
| toast drop-in | `UI.toast()` |
| accordion chevron rotate | `details.acc` |
| children fade and rise in when inserted | `.appear` container, `.appear-self` element |
| page push, pop and cross-fade | `UI.go()` with the View Transitions CSS in `kit.css` |

## Keyframes available

`pop` (scale .94 to 1 with a fade, no overshoot), `rise` (translate 14px plus fade), `slideup`, `drop` (from above), `shake` (error), `fade`, plus loader keyframes `spin`, `shimmer`, `indet`.

Entrance helpers: add `anim` plus one of `m-pop`, `m-slide`, `m-fade`, `m-shake` to an element to play it; add `m-stagger` to a container and give each child `style="--i:N"` for a staggered `rise`. Remove and re-add `anim` (force a reflow between) to replay. Duration and easing can be overridden per element with `--m-dur` and `--m-ease`.

```html
<div class="m-stagger anim group-list">
  <div class="row row-plain" style="--i:0">One</div>
  <div class="row row-plain" style="--i:1">Two</div>
</div>
```

## Recipes

- Error in a field: add `m-shake anim` to the field once, together with the red ring.
- New item in a list: `anim m-pop` on the new row for the first render only.
- Page change: `UI.go(() => showPage(id), "push" | "pop" | "fade")`. Going deeper pushes, Back pops, tabs fade.
  A tab "fade" is not a cross-fade: the old page goes at once and the new one fades in, so buttons never ghost across.
  If pages are hidden with `visibility: hidden`, also set `transition-duration: 0s` on everything inside a hidden page
  (`.page:not(.on) * { transition-duration: 0s !important }`). Buttons and chips transition `all`, which includes the
  visibility they inherit, so a leaving page's buttons would stay visible for their transition time and be captured by
  the view transition as ghosts. Hiding with `hidden` (display none) needs no such rule.
  Work out the direction from a depth per page (`{ list: 1, details: 2 }`), not from which button was pressed, so a
  page change the server drives animates the right way too. Give the top bar and tab bar a `view-transition-name`
  so they stay still while the page moves. Updates inside a page are not page changes: apply them directly. Never
  slide full pages on desktop: use `"fade"` there.
- Live data (a list mirrored from a server): render it into an `.appear` container with `UI.setChildren()`. The
  first render plays for every item, later updates only for what is new, so mirroring never flickers.
- Something shown or hidden with `hidden` (a pill, a banner, a section): add `appear-self` so it fades in instead
  of popping.
- Optimistic updates: change the UI immediately, then animate the correction if the server disagrees.

## Loading and entrance helpers (`ui.js`)

- `UI.play(el, "fade" | "pop" | "slide" | "shake" | "stagger", duration)` replays an entrance animation on any element. `"stagger"` rises the first 6 children one after another (`--i` is set for you). Use it for list and section entrances, tab changes (`"fade"`, `".25s"`) and icon swaps (`"pop"`, `".3s"`). Play an entrance once per change, not on every re-render: keep a key (for example id plus season) and replay only when it differs.
- `UI.reveal(img)`: put the `<img>` inside a `.skel` wrapper. The wrapper shimmers until the picture has loaded, then the picture fades in and the shimmer is removed. In long rows, put `.skel` on the first few wrappers only (about 6), because every shimmer is a running animation.
- `UI.loadBg(el, url, callback)`: a background image that fades in once loaded. Put a `.skel` layer behind it and remove it in the callback.
- Status that is waiting on a connection: a dot in `yellow` that turns `green` or `red`; no pulsing.

No flashes:

- A page that is loading shows its own skeleton, never another screen's fallback (for example a control pad) for a
  split second.
- Remember the last data a page showed (an `<app>_` storage key) and render it at once on start, before the
  connection is up; then skip updates identical to what is shown.
- Images: always go through `UI.reveal()`. It leaves cached pictures alone and only fades in ones that are still
  loading after 80ms; fading every picture from 0 makes each re-render flash the placeholder color.
- Prefer CSS (`@starting-style`, `.appear`, View Transitions) to a JS animation library. If a project adds one for
  gestures, it vendors the file (offline rule) and removes the matching CSS `:active` scale so presses don't double.

Which loader where: skeletons for a page, list or image that is loading; `spin-ring` on a button or row while its action runs (hide it when the result arrives, and give it a timeout so it can never spin forever); `spin-dots` for "more is still arriving" at the end of a list.

