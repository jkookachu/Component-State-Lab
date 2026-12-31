# Case study notes

Captured while building, because they are hard to reconstruct later.

## Grid layouts considered

Mockups are in `docs/case-study/`.

- **A, Gallery (rejected):** `grid-a-gallery-desktop.png`, `grid-a-gallery-mobile.png`
- **B, Ledger (chosen):** `grid-b-ledger-desktop.png`, `grid-b-ledger-mobile.png`

## AI suggestions overridden, with before and after

**The first finished layout.** It passed every test, but it asked visitors to read a table. The request was to refine it and make it more interactive and intuitive. What a review of the page at 1440 by 900 found:

- 24 buttons on first load did nothing. 3 worked.
- The live component was gone after one scroll.
- Using it never pointed to the matching state.

Two working prototypes came next, built from the real components:

- **A, Stage:** `stage-prototype-a.png`. The base of the final layout.
- **B, Handles:** `stage-prototype-b.png`. Its handles were added to A, behind an Edit button.

Before and after: `stage-before.png`, `stage-after.png`, `stage-after-editing.png`.

## Accessibility bugs found by hand that automated tests missed

None yet.

Related, found by testing the tool itself: axe skips `inert` content. A button that failed three rules reported none once it was inside an inert wrapper, so scanning the shipped grid would have proved nothing.

Related, found by looking at screenshots while every test passed:

- The contrast result and "Fix it" sat below the fold on first load. It now has a test.
- Hover made light accents look faded, close to disabled. The contrast numbers were fine.
- Choosing one theme left an empty column in the middle of the grid. The tests only checked that the other theme was hidden. It now has a test.
- The roomy preset pushed one button to a second line, which broke the column alignment the ledger depends on. It now has a test.

- On a short phone, the open token sheet covered the live component, so a visitor could not see what changed. It now has a test at five screen sizes.

- Lists and hit areas from the tiles came through the stage as they scrolled behind it, and would have taken its clicks. It now has a test.

Related, caught by a test when the layout changed: the long button labels had enough room to fit on one line, so the "Long content" state showed nothing special.

Related, caught by axe while every other test passed: the Combobox list scrolled inside a wrapper instead of being the scrolling element itself. axe warns that a wrapper like that can be out of reach of the keyboard in Safari.

## Tradeoffs explained differently to a designer and an engineer

None yet.
