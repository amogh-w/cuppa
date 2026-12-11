# Web front end

Facts about phone-first PWA pages and the React/Vite/Tailwind stack. Design, motion and accessibility questions go through the `cuppa-ui` router to the design skills; the UI kit is documented in `shared/ui-kit/docs`. Neither is repeated here. Entries use `entry-template.md`, newest first.

## One self-contained page, no CDN

- **Detail:** Assemble the page from parts in the build step and embed it in the binary with `include_str!`; commit generated CSS and icon sprites, rebuild with `npm run build`, and never edit a generated file. Tailwind finds a class only if it appears whole in the markup or script. Build markup from kit classes; Tailwind utilities are for layout.

## Cache names come from a hash, not a hand-written version

- **Detail:** Stamp the service worker cache name from a hash of the page at runtime. Do not hard-code a version. No service worker is possible on plain HTTP origins.

## Touch and layout

- **Detail:** Touch targets at least 44 px; respect safe-area insets. Size an editor from its panel with container query units, not from the window height. A QR code box must keep a light background in every theme or it stops scanning.

## Test with synthetic events, never real actions

- **Detail:** Check the page at phone size (an iframe of 390x844 from a blob URL keeps the real origin) in a dark and the light theme. Drive it with synthetic touch and pointer events and a `WebSocket.prototype.send` spy. Never trigger power, close, launch or clipboard writes on the user's machine. A headless Chrome load at 390x844 watching for script errors is the cheapest smoke test when there is no build step.

## React: spread inherited props before explicit ones in recursive components

- **Found by:** nesting one folder froze the tab
- **Detail:** `<FolderRow folder={f} {...props} />` let `props` carry the parent's `folder`, so every child rendered its parent again forever. Test nested data in the browser; nothing else catches it.

## Dev servers on Windows miss file changes

- **Detail:** Vite has served stale modules and `uvicorn --reload` has kept old backend code. If a change does not show up, touch the file or restart before debugging further.

## Confirm disruptive actions in the app, not the browser

- **Detail:** Use the kit's confirm dialog for every disruptive or hard-to-undo action, never `window.confirm`. Open generated PDFs inline in a new tab with `rel="noopener"`; the browser's viewer saves and prints.

## Drag and drop

- **Detail:** Carry ids in a custom data type; mark inner links and images `draggable={false}` so a drag starts on the tile, not on the image.
