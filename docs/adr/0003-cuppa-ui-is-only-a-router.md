# cuppa-ui is only a router

cuppa-ui no longer holds a UI kit or any UI rules. It picks one of three design skills for each request, in priority order (1. Impeccable, 2. Emil Kowalski, 3. Jakub Krehel): Impeccable for designing, critiquing, auditing and polishing screens, and whenever nothing more specific fits; Emil for motion, gestures, layout shift and making a web app feel native on mobile; Jakub for accessibility, layout across screen widths, typography, interface copy and branch reviews. It may suggest one follow-up skill. Its only other part is a folder of **Palettes**. The former kit moved to the shared library so the harness can still sync it to projects that use it, and the `harness lint` UI rules were deleted, so the design skills, not a lint, now judge a project's UI.

## Considered Options

- **A kit with hard rules and a lint** (the previous design): one consistent look enforced in every project. Dropped because the rules kept overruling skills that do this work better, and the owner wants to talk to one entry point that decides.
- **Palettes read by the kit through Catppuccin-named `--c-*` variables**: dropped with the kit, since nothing is left to read them.
- **Deleting the kit outright**: projects that use it would lose their sync.
