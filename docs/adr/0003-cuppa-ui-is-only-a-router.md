# cuppa-ui is only a router

cuppa-ui no longer holds a UI kit or any UI rules. It picks one of three design skills for each request, in priority order (1. Impeccable, 2. Emil Kowalski, 3. Jakub Krehel): Impeccable for designing, critiquing, auditing and polishing screens, and whenever nothing more specific fits; Emil for motion, gestures, layout shift and making a web app feel native on mobile; Jakub for accessibility, layout across screen widths, typography, interface copy and branch reviews. It may suggest one follow-up skill. Its only other part is a folder of palettes. The `harness lint` UI rules were deleted, which leaves judging a project's UI to the design skills. The kit itself was later removed (ADR 0005).

## Considered Options

- A kit with hard rules and a lint (the previous design) enforced one look in every project. It was dropped because the rules kept overruling skills that do this work better, and the owner wants one entry point that decides.
- Palettes read by the kit through Catppuccin-named `--c-*` variables went with the kit, since nothing was left to read them.
