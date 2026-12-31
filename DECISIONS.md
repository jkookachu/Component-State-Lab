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

## Phase 2

- **One generated stylesheet holds every token.** Alternative: a hand-written default file plus inline overrides. The same function makes the first paint, every live change, and later the Tokens tab, so they cannot disagree.
- **Hover and pressed move away from the page: darker in light mode, lighter in dark.** Alternative: always toward more label contrast. That version turned light accents pale on hover. The direction flips only when there is no room or the label would drop below 4.5:1.
- **The dark accent is 0.25 lighter in OKLCH, capped at 0.85.** Alternative: no cap. Without it, yellow turns white in dark mode.
- **"Fix it" keeps the hue and moves lightness, in both directions, and takes the closest pass.** Alternative: search every color. A different hue would not feel like the visitor's color. In a sample of 2,520 accent and tone combinations it always found an answer.
- **Ratios round down.** Alternative: normal rounding, which can show 4.49 as "4.5:1. It needs 4.5:1."
- **Only failures and Exempt get a badge.** Alternative: a pass badge on every cell. The grid stays quiet, so a problem stands out.
- **Badges use the lab's fixed colors and reserved space.** Alternative: specimen colors in the flow. A bad token cannot hide its own warning, and rows do not jump.
- **The contrast result is pinned to the bottom of the panel.** Alternative: let it scroll with the controls. It is on screen at first load, before any scrolling.
- **Reset returns to Studio.** Alternative: back to the last preset picked. One predictable starting point is easier to trust.
- **"Try it" follows the theme choice, and stays light when both are shown.** Alternative: two live copies. One interactive component is clearer for keyboard users.

## Phase 3, Text Field

- **Help text sits above the field, messages below it.** Alternative: both below. Autofill menus and phone keyboards cover what is below, and an error should not push the help away.
- **Leaving an untouched field is not an error.** Alternative: strict validation on every blur. Tabbing past a field is not a mistake.
- **One message at a time: checking, then error, then success.** Alternative: stack them. Two messages would compete, and the old one is out of date anyway.
- **Error is always red and success always green, under any accent.** Alternative: derive them too. Meaning should not change with branding.
- **The spinner sits beside its message, not inside the field.** Alternative: at the end of the input. It never covers a long value.
- **Badges judge the component on screen, but "Fix it" and "Surprise me" satisfy all of them.** Alternative: only the current one. A fix would break again after switching components.
- **Only the chosen component is mounted.** Alternative: hide the others with CSS. Fewer elements, and no hidden copies for assistive technology to find.

## Phase 3, Combobox

- **The page opens on Combobox, while the picker keeps the simplest component first.** Alternative: move Combobox to the top of the list. The spec asks for this first view, and the list still reads from simple to complex.
- **Combobox lists options and reports text. Filtering or fetching belongs to the page that uses it.** Alternative: filter inside. The same component then works with a short list or a server.
- **Focus alone does not open the list. A click, typing, or an arrow key does.** Alternative: open on focus. Tabbing through a form should not make lists jump open.
- **No option is active until someone moves to one.** Alternative: highlight the first match. Enter could then pick something nobody chose.
- **Leaving with unfinished text puts back the last choice.** Alternative: keep the text and show an error. The field can only hold a real option, so it never shows an answer it does not have.
- **Escape closes the list and keeps the text. A second Escape clears the field.** Alternative: clear at once. The first press should never lose work.
- **The active option is a solid accent fill, and the choice is a check with bold text.** Alternative: a pale tint. A tint is about 1.1:1 against the page, so the keyboard position would be hard to see.
- **Earlier results stay up while new ones load.** Alternative: swap in a loading row on every key press, which makes the list blink.
- **A failed load does not mark the field invalid, and offers "Try again".** Alternative: a red border. The visitor did nothing wrong. A wrong answer still sets `aria-invalid`.
- **Broad searches answer more slowly in the demo.** Alternative: one fixed delay. Answers can then arrive out of order, which is the case the component has to survive.
- **Combobox repeats some Text Field styles.** Alternative: a shared file. Each component can be copied on its own.

## Phase 3, File Upload

- **A real file input, invisible, covers the whole drop area.** Alternative: a button that clicks a hidden input. The browser then handles clicks, keys, and screen readers, and there is less to break.
- **Uploading starts as soon as a good file is chosen.** Alternative: a separate Upload button. One less step, and Cancel is right there.
- **One file at a time.** Alternative: a list. The spec describes one file, and a list would need its own set of states.
- **"File attached" is a file saved earlier. Success is a file that just finished.** Alternative: treat them as one state. A returning visitor does not need to be told that it worked again.
- **The Error row shows two examples.** Alternative: only one. A wrong file and a broken upload need different fixes, so they look different.
- **A wrong file is not attached. A failed upload keeps its file.** Alternative: treat both the same. Trying again should not mean finding the file again.
- **"Cancel" becomes "Remove" on the same button.** Alternative: two buttons. Keyboard focus stays in place when the upload ends.
- **Screen readers hear the start and the result, not every percent.** Alternative: announce progress. It would talk over everything else. The bar still reports its value when asked.
- **File sizes round up.** Alternative: normal rounding, which can say a file is 5 MB and over the 5 MB limit.
- **File type is checked by the end of the name.** Alternative: read the file's contents. That is a server's job, and this demo says it never uses the file.
- **A drop is refused while a file is attached or the field is off.** Alternative: ignore it. The browser would then open the file and leave the page.

## Phase 4, code and sharing

- **The code shown is the real file, read when the site is built.** Alternative: a second copy written for display. A copy would slowly drift from the component on screen.
- **Selectors that exist only for the grid are removed from the copied CSS.** Alternative: leave them in. Nobody needs `data-force-state` in their own project.
- **Copied tokens also work with no `data-theme`, and name the font.** Alternative: copy exactly what this page uses. The page's font variables do not exist in another project, so the font would silently be wrong.
- **Specimens set their own `box-sizing`.** Alternative: rely on a page reset. Without one, a copied field would be wider than its container.
- **No syntax colors.** Alternative: a highlighting library. That is a new dependency and more to download, for code that people mostly copy.
- **The code panel sits below the grid.** Alternative: above it. The states are the point of the page, and the code is what you take home.
- **The "Press Ctrl+C or Cmd+C" hint stays. "Copied" goes away after four seconds.** Alternative: hide both. The hint asks for something, so it should not disappear first.
- **Links hold only what differs from the defaults.** Alternative: always store everything. Links stay short, but a link will follow along if a default ever changes.
- **Other parameters in the address stay.** Alternative: rewrite the whole query string. Campaign tags on a portfolio link should survive.
- **A shared link hides the page until its view is ready.** Alternative: show the defaults first, then switch. That would flash the wrong component and colors. If scripts never load, the page appears after three seconds.
- **A shared link does not store the code tab, typed text, or scroll position.** Alternative: store them too. The spec asks for the component and tokens, and we agreed to add the theme.
- **The copied code is tested in a separate React project.** Alternative: trust that it works. The test copies through the real buttons, runs a strict type check, builds, and compares ten states in both themes with the originals.

## Phase 5, polish

- **The token sheet does not block the page behind it.** Alternative: a modal sheet with a dimmed page. Watching the component change is the point, so the page still scrolls and works.
- **One copy of the controls serves the side panel and the sheet.** Alternative: a second set for phones. CSS picks the layout, so the first paint is right and there is nothing to keep in step.
- **The bar also shows the contrast result.** Alternative: only a "Tokens" button. A problem should be visible while the sheet is closed.
- **Opening the sheet brings the live component into view.** Alternative: leave the page where it is. On a short phone the sheet covered the component. Visitors who have scrolled on to the states are not moved.
- **On phones the "Component" and "Tokens" headings are for screen readers only.** Alternative: show them. The row and the button already say it, and the space goes to the component.
- **Hover colors show only for pointers that hover.** Alternative: always. After a tap the color stayed, and looked like a selection.
- **Off-screen grid rows are drawn as usual.** Alternative: `content-visibility`, which skips them. Measured over four runs each, it made no difference.
- **The social image is a still picture made from the real button.** Alternative: draw it with code at build time. A picture is simpler and never changes per link. It has to be made again if the button changes.

## Interface refresh

Added after Phase 5, on request. The stage, the held states, and the handles go beyond the spec. The tiles replace the ledger rows from Phase 1.

- **A stage names the state of the live component.** Alternative: the earlier demo and table, which never linked what you did to the state it showed. On first load, 24 buttons there did nothing and 3 worked.
- **The live state is read from the page.** Alternative: have each component report it. The components stay free of lab code, so the code you copy does too.
- **Every state is a tile that opens on the stage.** Alternative: keep the table rows. The notes now show one at a time, on the stage, so more states fit on a screen.
- **Specimens in tiles are drawn at 75%.** Alternative: full size, which fits half as many. The stage shows them at full size, and tests compare them at full size.
- **A tile has one real button, its name, and the whole tile is its hit area.** Alternative: put the specimens inside the button. Screen readers would then hear every label in it, and buttons cannot hold other buttons.
- **The live component stays on the page while a state is held.** Alternative: remove it. Anything typed or uploaded would be lost.
- **The held state is in the link.** Alternative: only the component and tokens, as in Phase 4. "Look at this error state" is a likely reason to share.
- **Handles appear only while editing.** Alternative: always show them. They cover the component, and a drag could be mistaken for a press.
- **Handles repeat controls from the panel.** Alternative: only the handles. The panel has exact values, and is easier to use with a screen reader or on a phone.
- **Handles use one fixed pink.** Alternative: the accent. They have to stand out from any accent and either theme.
- **The stage follows the page only on large screens.** Alternative: everywhere. On a phone it would cover most of the screen.
- **Screen readers hear the note for a state you choose, not for live ones.** Alternative: announce both. Live components already announce themselves, and naming every hover would never stop talking.
