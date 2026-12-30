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

## Tradeoffs explained differently to a designer and an engineer

None yet.
