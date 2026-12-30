# Decisions

Choices the spec did not cover, or where two parts of it disagreed. Format: what was chosen, the alternative, and why.

## Agreed before Phase 1

- **On-accent text is black or white, whichever contrasts more.** Alternative: always white. The better of the two is never below 4.58:1, so labels on accent fills stay readable. Failures show up where the accent sits on the page instead.
- **One accent input, with a fixed lightness shift for dark mode.** Alternative: the same accent in both themes. In a sample of about 636,000 colors, none reached 4.5:1 as text on both white and #111. The shift is fixed, not contrast-aware, so poor choices still get flagged.
- **Build order is Text Field, Combobox, File Upload.** Alternative: the spec's order, with Combobox last. File Upload is first to be cut and Combobox must not be cut, so Combobox is built first.
- **The URL also stores the theme view (light, dark, or both).** Alternative: component and tokens only. A shared link has to restore the same view.
- **axe scans run with `inert` switched off.** Alternative: scan the grid as shipped. axe skips inert content, so a broken specimen would pass. The test removes the attribute from the real page, so no separate test page ships.
- **Mobile shows one theme at a time by default.** Alternative: both. Two specimens do not fit side by side at 320px.
- **Specimen fonts are Hanken Grotesk, Public Sans, Nunito, and IBM Plex Sans.** Alternative: any other four. Each preset gets a clearly different voice.

## Phase 1

- **TypeScript 6.0, not 7.** Alternative: 7 with an alias to the version 6 compiler. ESLint's TypeScript plugin supports versions below 6.1, and one compiler is simpler than two.
- **ESLint 9, not 10.** Alternative: 10 with peer dependency overrides. Next's config runs on 10, but some of its plugins do not list support yet.
- **Next's `agentRules` option is off.** Alternative: the default. It stops the dev server from adding an AGENTS.md file to the repo.
- **State grid is the Ledger: one row per state, with light and dark columns.** Alternative: a gallery of cells. Specimens line up vertically, so the differences between states are easy to see.
- **All three Button variants appear in every state row.** Alternative: a variant switcher. Nothing is hidden behind a control.
- **Loading uses `aria-disabled`, not `disabled`.** Alternative: the native attribute. `disabled` drops keyboard focus as soon as the action starts.
- **The loading announcement sits next to the button, not inside it.** Alternative: a live region inside. Screen readers do not reliably announce live regions inside a button.
- **The spinner pulses under reduced motion.** Alternative: stop it. A still spinner looks broken.
- **The live demo counts ignored clicks.** Alternative: ignore them silently. The behavior is invisible unless something reports it.
