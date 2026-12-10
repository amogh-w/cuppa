# Using cuppa-ui

cuppa-ui gives every app the same look: Catppuccin colours, native-style controls, one motion scale, a theme switcher. It is deliberately barebones. It owns the **tokens** and a small set of **base components**; the heavy lifting (critique, polish, animation craft, accessibility, layout review) is done by three public design skills that cuppa-ui calls and referees.

Install first: [install.md](install.md).

## What it is, and what it is not

| cuppa-ui does | The design skills do |
| --- | --- |
| Colours (Catppuccin roles, four flavors, user accent) | Critique and audit a screen (Impeccable) |
| Radius scale, type scale, surface layers | Polish and the "AI slop" check (Impeccable) |
| Base components: buttons, fields, lists, cards, sheets, toasts, loaders | Animation craft and review (Emil Kowalski) |
| One motion scale and one easing curve | Accessibility, every viewport width, small details (Jakub Krehel) |
| Theme switcher (`theme.js`) and small helpers (`ui.js`) | |
| A lint that fails a project when it breaks the above | |

Offline by rule: no CDN, no webfonts, no UI framework. The shipped result is one CSS file, an icon sprite and two small scripts.

## Talk to Claude, not to files

The skill is `cuppa:cuppa-ui`. You rarely name it; Claude picks it up from requests like:

- "Start a new web app with the cuppa look."
- "Restyle the settings page with cuppa-ui."
- "Add a bottom sheet for picking a device."
- "Review this screen" / "polish this page" / "animate the list" (cuppa-ui hands these to the design skills and keeps their output on the kit's tokens).

Every project that uses the kit should say so in its `CLAUDE.md`, so a session starts there rather than with another skill:

> All UI, design and animation work starts with the `cuppa:cuppa-ui` skill.

Projects made with `harness init` already have this line.

## Start a project

Ask Claude, or do it by hand:

1. **Copy the kit in.** `node <cuppa>/skills/cuppa-ui/scripts/init.mjs <project>` copies `kit.css`, `palette.css`, `theme.js`, `ui.js`, `icons.mjs` and `icons.txt` into `<project>/ui/`. It never overwrites without `--force`.
2. **Install the build tools.** `npm i -D tailwindcss@4.1.11 @tailwindcss/cli@4.1.11 lucide-static@0.540.0`
3. **Add the build scripts** to `package.json` (change `public/` to the folder you serve):

   ```json
   "icons": "node ui/icons.mjs --list ui/icons.txt --out public/icons.svg",
   "css": "tailwindcss -i ui/kit.css -o public/app.css --minify",
   "build": "npm run icons && npm run css"
   ```

4. **Wire the page:** `app.css` in `<head>`, `theme.js` as a plain script in `<head>` (it sets the theme before the first paint, so nothing flashes), `ui.js` last in `<body>`.
5. `npm run build`, open the page in Latte and in Mocha.

Serving from Vite, React or an embedded Rust binary is covered in `skills/cuppa-ui/references/setup.md`.

## Build a screen

1. **Use kit classes for the look**, Tailwind utilities only for layout and spacing. `btn btn-filled`, `card`, `group-list` with `row`, `field`, `seg`, `sheet`, not long utility strings.
2. **Colours are roles, never hex:** page `bg-mantle`, card `bg-base`, control `bg-surface0`, text `text-text` / `text-subtext0`, one `accent` per screen. Green, red, yellow and blue only for meaning. Text on a solid accent is `text-crust`.
3. **Icons are Lucide**, by name: add the name to `icons.txt`, rebuild, use `<use href="/icons.svg#name">`. No emoji. An icon-only button needs `aria-label`.
4. **Overlays are native:** `<dialog class="modal">`, `<dialog class="sheet">`, `popover` menus, `UI.toast()`, `UI.confirm()`.
5. **No pop-in, no flash:** lists go through `UI.setChildren()` inside an `.appear` container, page changes through `UI.go()`, images through `UI.reveal()`.

Find the markup for a component in the gallery (below) or in `skills/cuppa-ui/references/` (`controls.md`, `surfaces.md`, `overlays-feedback.md`, `tokens.md`).

## Theme

`theme.js` stores three choices: **flavor** (Auto, Latte, Frappé, Macchiato, Mocha; Auto follows the OS), **accent** (any Catppuccin accent, lavender by default) and **corner radius** (tight, regular, soft). Every colour and radius in the kit follows them live. An app that wants a picker copies the `#themePanel` block from the gallery; an app without one still loads `theme.js` so Auto works. Never write a second switcher. App data in `localStorage` uses its own prefix (`myapp_...`); `ui-*` belongs to the theme.

## Motion

One curve, three durations, transform and opacity only, no bounce, exits faster than entrances, and nothing grows in from a tiny scale. The kit's components already move this way. The numbers live in one place, `skills/cuppa-ui/references/motion.md`; project docs link there and never repeat them. Reduced motion is handled globally.

## The design skills

Install them as in [install.md](install.md#4-add-the-design-skills-optional). Then:

| When | Ask for / run |
| --- | --- |
| First time in a project | `/impeccable init`, then `/impeccable document` (records the kit's tokens in `DESIGN.md`) |
| A screen looks off, or before merging UI work | `/impeccable critique`, then `/impeccable audit` |
| Last pass before calling it done | `/impeccable polish` |
| Add or tune an animation | `emil:animate`; check interruptions with `emil:interrupt-ui` |
| Long names, empty lists, worst-case data | `emil:break-ui`, `/impeccable harden` |
| Keyboard, focus, screen readers | `interfaces:better-accessibility` |
| Phone to desktop widths | `/impeccable adapt`, `interfaces:better-layout` |
| One ranked review of a whole screen | `interfaces:better-interface` |

Every command and skill in the three sets is listed in `skills/cuppa-ui/references/skill-catalog.md`.

**Who wins.**

1. The kit's tokens always win: colour, radius, type, layers and the motion numbers. A suggestion to change one of those is not applied. **Exception, colour-only mode:** a project that sets `ui.colourOnly: true` in `harness.json` lets the kit decide colour (roles, flavors, accent, theme switcher, storage keys, icons) and owns type, shape, layers and motion itself; the lint then skips its motion, radius, type and surface rules, and the skills decide those.
2. Anything else the skills suggest is applied in the project, written with kit tokens (`var(--ctp-*)`, `var(--r-card)`, `var(--ease)`).
3. Where the skills disagree with each other, the decision is already made and written down in `skills/cuppa-ui/references/design-skills.md`. A new disagreement goes to the skill with more GitHub stars (Impeccable, then Emil, then Jakub) and is added there.

## Before you call a screen done

1. Look at it in Latte and Mocha, at phone width and desktop width.
2. Go through `skills/cuppa-ui/references/checklist.md`.
3. Run the lint: `node <cuppa>/scripts/harness.mjs lint` (or ask "lint the UI"). It fails on hex colours, external URLs, emoji, unknown icons, off-scale motion, radii or type sizes, wrong surfaces, unsafe `innerHTML`, unlabelled icon buttons and unprefixed storage keys (a colour-only project skips the motion, radius, type and surface checks).
4. If Impeccable is installed: `npx impeccable detect src/` for the taste rules the lint cannot see.

## Change the kit

Change it only when **every** app needs the change; otherwise it belongs in the project's own stylesheet, written with kit tokens.

1. Edit the master in the cuppa clone: `skills/cuppa-ui/assets/src/kit.css`, `ui.js` or `theme.js`. Never edit a project's copy.
2. If it is a rule, update the skill's reference (`motion.md` for motion) and mirror anything mechanical in `scripts/lint.mjs` with a test in `tests/lint.test.mjs`.
3. Rebuild the gallery: `npm run build` in `skills/cuppa-ui/assets`.
4. `node scripts/harness.mjs sync --write`, `npm run build` in each project, then `node scripts/harness.mjs check`.
5. `node scripts/harness.mjs release`, commit, push, and `/plugin update cuppa@cuppa` wherever it is installed.

## See every component

```sh
cd <cuppa>/skills/cuppa-ui/assets
python -m http.server 8800 --bind 127.0.0.1
```

Open `http://localhost:8800/gallery/index.html`. It shows every component and variant with a live flavor, accent and radius panel. No install needed; the built CSS ships with the skill.

## Troubleshooting

| Problem | Cause and fix |
| --- | --- |
| A class has no effect | Tailwind only builds classes it finds whole in your files. Do not build names like `bg-${color}`; write them out, or list them with `@source inline(...)` in `ui/kit.css`. Rebuild. |
| An old page shows after a rebuild | Serve unhashed files (`index.html`, `app.css`, `theme.js`, `ui.js`, `icons.svg`) with `Cache-Control: no-cache`. |
| The theme flashes on load | `theme.js` must be a plain, synchronous script in `<head>`. |
| An icon is blank | Its name is not in `icons.txt`, or the sprite was not rebuilt. |
| `harness status` reports drift | A project's copy differs from the master: `sync --write`, rebuild, `check`. |
| The lint fails on something a design skill wrote | The skill used its own value. Swap in the kit token or class; the kit wins. |
