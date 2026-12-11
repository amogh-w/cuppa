# No UI kit

cuppa no longer ships a UI kit. Once cuppa-ui became a router (ADR 0003), the kit was the only thing still deciding what components look like, and the web guide steered Claude to build from its classes before the design skills had a say. Components now come from the design skills (Impeccable, Emil, Jakub) and colours from the palettes in `skills/cuppa-ui/palettes/`. `cuppa.mjs` lost its separate kit path (`KIT_MASTERS`, `KIT_VERSION`) and ignores a leftover `kit` section in `cuppa.json`. Projects keep the kit files they already have, and the kit can be restored from git history if a later app wants it back.

## Considered Options

- Keeping the kit as an ordinary shared module (`stack: web`) would have given sync one path instead of two, but would still have handed every new web app a set of components before the design skills saw it.
- Keeping it unchanged would have left the only special case in `cuppa.mjs` in place for a look the owner no longer wants to impose.

## Consequences

The `dashboard` module's page loads `app.css`, `ui.js`, `theme.js` and an icon sprite from the app. Apps made before 0.13 have them from the kit; a new app that takes the dashboard supplies files with those names or changes its copy of `admin.html`.
