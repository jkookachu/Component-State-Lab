# Case study notes

Captured while building, because they are hard to reconstruct later.

## Grid layouts considered

Mockups are in `docs/case-study/`.

- **A, Gallery (rejected):** `grid-a-gallery-desktop.png`, `grid-a-gallery-mobile.png`
- **B, Ledger (chosen):** `grid-b-ledger-desktop.png`, `grid-b-ledger-mobile.png`

## AI suggestions overridden, with before and after

None yet.

## Accessibility bugs found by hand that automated tests missed

None yet.

Related, found by testing the tool itself: axe skips `inert` content. A button that failed three rules reported none once it was inside an inert wrapper, so scanning the shipped grid would have proved nothing.

Related, found by looking at screenshots while every test passed:

- The contrast result and "Fix it" sat below the fold on first load. It now has a test.
- Hover made light accents look faded, close to disabled. The contrast numbers were fine.
- Choosing one theme left an empty column in the middle of the grid. The tests only checked that the other theme was hidden. It now has a test.
- The roomy preset pushed one button to a second line, which broke the column alignment the ledger depends on. It now has a test.

- On a short phone, the open token sheet covered the live component, so a visitor could not see what changed. It now has a test at five screen sizes.

Related, caught by axe while every other test passed: the Combobox list scrolled inside a wrapper instead of being the scrolling element itself. axe warns that a wrapper like that can be out of reach of the keyboard in Safari.

## Tradeoffs explained differently to a designer and an engineer

None yet.
