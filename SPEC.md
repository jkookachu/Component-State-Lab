# Component State Lab: Build Spec

## How to use this spec (for Claude Code)

1. Read the whole spec, then reply with a short plan and any conflicts you see. Do not write code yet.
2. Build one phase at a time. Stop at the end of each phase, list what changed, and wait for my review.
3. Commit at the end of each phase, or more often, with clear messages.
4. If you make a decision this spec does not cover, add one line to `DECISIONS.md`: what you chose, the alternative, and why.
5. Do not add features, dependencies, or components that are not listed here without asking.
6. Do not use em dashes in any UI copy or documentation.

## 1. What it is

A single-page tool that shows every state of a UI component side by side. Visitors can change design tokens live, see accessibility problems as they appear, try the real component, and copy the code.

**Audience:** hiring managers and engineers for product design and design engineering roles.

**What it must prove within 60 seconds**

- I design the states most mockups leave out.
- I think in systems and tokens, not single screens.
- I build accessible, production-quality components.

**Success test:** someone with no instructions changes a token, notices a state react, and uses a component by keyboard within one minute.

## 2. Scope

### In version 1

- Four components: Button, Text Field, Combobox, File Upload
- State grid for each component
- Live, interactive version of each component
- Token panel with presets
- Contrast checks
- Copy code
- Shareable URL
- Light and dark mode, shown side by side or one at a time

### Not in version 1

- Accounts, database, analytics dashboards, or AI features
- Figma export
- User-uploaded components
- More components (Switch and Dialog are the first candidates later)

## 3. Tech stack

- Next.js (App Router), React, TypeScript in strict mode
- CSS variables for all tokens
- CSS Modules for component styles, so copied code works without a framework
- Vitest and Testing Library for unit and interaction tests
- Playwright with axe for end-to-end and accessibility tests
- Deploy to Vercel as a static page. No API routes or environment variables are needed.

Use current stable versions and check each library's docs rather than relying on memory. Build the four components by hand. Do not use a component library, because the components are the point of the project.

## 4. Page layout

### Desktop (1024px and up)

- **Header:** tool name, one-line description, link to the case study, link to the GitHub repo
- **Left panel (about 280px, sticky):** component picker, then token controls
- **Main area, top:** the live component, labeled "Try it"
- **Main area, middle:** the state grid
- **Main area, bottom:** code panel with tabs

### Mobile (below 1024px)

- Component picker becomes a horizontal scrolling row
- Token controls move into a bottom sheet opened by a "Tokens" button
- State grid becomes one column
- The visitor must still see the component change while the sheet is open, so cap the sheet at about half the screen height

### First load

- Open on the Combobox, the most impressive component, with the default preset
- No intro modal, tour, or empty state
- One short hint near the token panel: "Change a token. Every state updates."

## 5. Components and states

Each grid cell shows the component, the state name, and one short note on why the state is designed that way.

| State | Button | Text Field | Combobox | File Upload |
|---|---|---|---|---|
| Default | Yes | Yes | Yes | Yes |
| Hover | Yes | Yes | Yes | Yes |
| Focus visible | Yes | Yes | Yes | Yes |
| Pressed | Yes | N/A | N/A | N/A |
| Filled / selected | N/A | Yes | Yes | Yes, file attached |
| Open | N/A | N/A | Yes | N/A |
| Drag over | N/A | N/A | N/A | Yes |
| Loading | Yes | Yes, validating | Yes, fetching options | Yes, with progress |
| Empty | N/A | N/A | Yes, no results | N/A |
| Error | N/A | Yes | Yes | Yes |
| Success | N/A | Yes | N/A | Yes |
| Disabled | Yes | Yes | Yes | Yes |
| Long content | Yes | Yes | Yes | Yes, long filename |

When a state does not apply, leave it out of the grid. Below the grid, add a collapsed "States we left out" list with a one-line reason for each, for example: "Button has no error state. The error belongs to the form or action that failed."

### Behavior requirements

**Button**
- Variants: primary, secondary, quiet
- Loading keeps the button's width, stays focusable, ignores repeat clicks, and announces its status
- Long labels wrap. They do not truncate.

**Text Field**
- Visible label, optional help text, error text
- Error and help text are linked with `aria-describedby`; errors also set `aria-invalid`
- Error is shown with an icon and text, never color alone
- Live version validates on blur, then on change after the first error

**Combobox**
- Follow the WAI-ARIA Authoring Practices pattern for an editable combobox with a listbox popup
- Arrow keys move, Enter selects, Escape closes, typing filters
- Focus stays in the input; use `aria-activedescendant` for the active option
- Announce the number of results after filtering
- Live version simulates a fetch with a short delay. Ignore outdated responses if the visitor types quickly.
- Provide a control to trigger the error and no-results states

**File Upload**
- Click, keyboard, and drag and drop all work
- Simulate upload progress in the browser. Never send the file anywhere, and say so in the UI.
- Handle wrong file type, file too large, cancel, and retry
- Long filenames truncate in the middle so the extension stays visible

## 6. Key technical decisions

### Forcing states in the grid

Browsers cannot hold several elements in hover or focus at once. Give each component a `data-force-state` attribute, and write every interactive style against both the real pseudo-class and the forced attribute in the same rule:

```css
.button:hover,
.button[data-force-state="hover"] {
  background: var(--color-accent-hover);
}
```

This keeps the grid honest, because the grid and the live component share one set of styles. Do not create separate "hover-looking" copies.

### Keeping the grid accessible

- Grid specimens are `inert`, so keyboard users do not tab through dozens of fake controls
- Each cell has a real text heading and description outside the inert element, so screen reader users still get the content
- Only the "Try it" component is interactive
- Generate unique IDs with `useId`, since each component renders many times
- In the grid, the open Combobox renders its list in normal flow inside the cell, not in an overlay

### Light and dark side by side

Scope themes with a `data-theme` attribute on a wrapper, not only on `<html>`, so both can appear on one page.

### Copied code

Read code shown in the panel from the real source files at build time. Never keep a second, hand-typed copy. Remove the `data-force-state` selectors from copied CSS, and test that the result still works.

## 7. Tokens

### Editable tokens

| Token | Control | Range |
|---|---|---|
| Accent color | Color picker and hex input | Any |
| Neutral tone | Segmented control | Cool, neutral, warm |
| Corner radius | Slider | 0 to 24px |
| Density | Segmented control | Compact, default, roomy |
| Border width | Slider | 1 to 3px |
| Font | Select | 4 options, self-hosted through `next/font` |
| Motion speed | Slider | 0 to 400ms |

Derive hover, pressed, subtle, and on-accent colors from the accent color. Put the derivation in one pure, tested function. Use OKLCH so lightness changes look even across hues.

### Presets

Include four presets that look clearly different from each other. Name them by character, not by brand:

- **Studio** (default)
- **Civic**: high contrast, square, sturdy
- **Soft**: round, warm, roomy
- **Dense**: compact, for data-heavy tools

Include "Reset" and "Surprise me". "Surprise me" must only produce combinations that pass the contrast checks.

## 8. Contrast checks

- Check text at 4.5:1, and control boundaries, icons, and focus rings at 3:1
- Check both light and dark themes
- When a pair fails, show a badge on the affected cells and a summary near the token panel
- Name the problem in plain words: "Button label on accent is 3.1:1. It needs 4.5:1."
- Offer "Fix it", which moves the accent to the nearest passing color and shows before and after
- Disabled controls are exempt under WCAG. Mark them "Exempt" and do not show a pass.
- Label the feature "Contrast checks", not "Accessible" or "WCAG compliant", because it only tests contrast

## 9. Code panel

- Tabs: Component (TSX), Styles (CSS), Tokens (CSS variables with the visitor's current values)
- Copy button on each tab, with visible and announced confirmation
- If clipboard access fails, select the code and show "Press Ctrl+C or Cmd+C to copy"

## 10. Shareable URL

- Store the selected component and changed tokens in the query string
- Update with `replaceState`, debounced, so the Back button still works
- Validate every value from the URL. Fall back to the default if a value is missing, invalid, or out of range.

## 11. Visual direction

- The lab itself stays quiet so the components are the loudest thing on the page
- The lab's own interface uses fixed tokens. Visitor changes affect only the specimens, so nobody can make the controls unreadable.
- Headings in Urbanist, to match my portfolio site
- Avoid the default AI look: purple gradients, glass cards, emoji icons, and everything inside a rounded box
- Use alignment, spacing, and type to separate cells before adding borders
- Before styling, show me two layout directions for the state grid and let me choose

## 12. Quality bar

- Everything works by keyboard alone, in a logical order, with a visible focus indicator
- Works at 320px wide and at 200% zoom without lost content or features
- Respects `prefers-reduced-motion`, and shows a note when the motion slider is overridden
- Pointer targets are at least 24 by 24px, and 44 by 44px for main controls on touch screens
- Lighthouse mobile scores of 95 or higher for Performance, Accessibility, and Best Practices
- No layout shift while loading fonts or changing components
- Token changes feel instant: update CSS variables, do not re-render the whole grid
- Zero TypeScript errors, no `any`, and no console errors

### Tests

- Color derivation, contrast math, and URL parsing: unit tests, including invalid input
- Combobox: every keyboard interaction, plus outdated fetch responses
- File Upload: wrong type, too large, cancel, retry
- One end-to-end flow: change a token, switch component, copy code, reload from the shared URL
- axe scan of every component in both themes

Automated tests do not replace manual checks. I will test with a keyboard and VoiceOver before launch.

## 13. Suggested structure

```text
app/
  page.tsx
  layout.tsx
components/
  specimens/        The four showcased components
    button/
    text-field/
    combobox/
    file-upload/
  lab/              The tool's own interface
lib/
  tokens/           Defaults, presets, color derivation
  contrast/
  url-state/
content/
  states.ts         State lists, notes, and reasons for left-out states
tests/
DECISIONS.md
README.md
```

Code in `specimens` must never import from `lab`. That keeps the showcased components portable.

## 14. Build phases

### Phase 1: One component, end to end
Project setup, tokens as CSS variables, Button with all states, forced states in the grid, and the live version. Show me the two grid layout directions here.

**Done when:** every Button state appears in the grid and matches its live behavior.

### Phase 2: Token panel
All controls, presets, color derivation, light and dark, and contrast checks with "Fix it".

**Done when:** changing any token updates every specimen, and failing colors are flagged correctly.

### Phase 3: Remaining components
Text Field, then File Upload, then Combobox. Stop for review after each one.

**Done when:** all behavior requirements in section 5 pass their tests.

### Phase 4: Sharing and code
Code panel, copy, and URL state.

**Done when:** copied code runs in a fresh React project, and a shared link restores the same view.

### Phase 5: Polish
Mobile layout, performance, motion, copy, social sharing image, and README.

**Done when:** everything in section 12 passes.

**If time runs short:** cut File Upload first, then "Surprise me". Do not cut accessibility, tests, or the Combobox.

## 15. README contents

- One sentence on what it is, a short GIF, and a live link
- Why I built it
- Three decisions worth reading about: forced states, the inert grid, and color derivation
- How I used AI: what I delegated, what I rejected, and what I rewrote
- Known limits and what I would do next

## 16. Case study notes to capture while building

Keep these as you go, because they are hard to reconstruct later:

- Screenshots of the grid layout I rejected
- One AI suggestion I overrode, with before and after
- One accessibility bug found by hand that automated tests missed
- One tradeoff I would explain differently to a designer and an engineer
