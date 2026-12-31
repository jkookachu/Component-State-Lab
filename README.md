# Component State Lab

A one-page tool that shows every state of a UI component side by side, with live design tokens, contrast checks, and code you can copy.

![A visitor switches presets and changes the corner radius, and every button state updates. Then they save, and pick a city in the Combobox with the keyboard.](docs/demo.gif)

## Why I built it

Most mockups show a component at rest. People meet it while it is loading, failing, disabled, or holding a name that is far too long. I wanted those states in one place, where you can compare them, change the tokens under them, and use the real component.

It covers four components, built by hand with no component library: Button, Text Field, Combobox, and File Upload. Each state has a line on why it looks the way it does, and each component lists the states it leaves out and why.

## Three decisions worth reading about

**Forced states share the real styles.** The grid shows hover, focus, and pressed without anyone touching it. One rule covers both the real state and the forced one:

```css
.button:focus-visible,
.button[data-force-state="focus-visible"] {
  outline: 2px solid var(--color-focus-ring);
}
```

The grid cannot drift from the component, and tests compare the two. The forced selectors are removed from the code you copy.

**The grid is inert.** It holds dozens of controls that do nothing. Left alone, a keyboard visitor would have to tab through all of them. `inert` takes them out of the tab order and hides them from screen readers, while the headings and notes stay readable. The catch is that axe skips inert content, so the tests remove the attribute before they scan.

**One accent makes the whole palette.** You choose one color. The hover, pressed, subtle, and focus colors come from it in OKLCH, where equal steps look equal. Dark mode raises the lightness by a fixed amount. It does not quietly correct a poor choice, so the contrast checks can show you the problem and offer the nearest color that passes.

The smaller choices are in [DECISIONS.md](DECISIONS.md).

## How I used AI

I wrote the [spec](SPEC.md) and built this with Claude Code, one phase at a time, with a review at the end of each.

- **Delegated:** the code, the tests, and the first draft of the copy and docs.
- **Rejected:** a gallery layout for the state grid. I chose a ledger, where each row is one state and light and dark line up. Both mockups are in [docs/case-study](docs/case-study).

## Known limits

- The contrast checks only test contrast. Passing them does not make a component accessible.
- Automated tests run in Chromium. Safari, Firefox, VoiceOver, and real phones still need a check by hand.
- The city search, username check, and upload are simulated in the browser. Nothing you type or choose is sent anywhere.
- Copied code does not include the font files.

Next, I would add Switch and Dialog.

## Run it

```bash
npm install
npm run dev
```

Tests:

```bash
npm test
npx playwright install chromium
npm run build
npm run test:e2e
```

Built with Next.js, React, TypeScript, and CSS Modules. The page is static and needs no environment variables.
