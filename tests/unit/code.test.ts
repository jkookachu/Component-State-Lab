import { describe, expect, test } from "vitest";
import { readSources } from "@/lib/code/read-sources";
import { stripForcedStates } from "@/lib/code/strip-forced-states";
import { tokensToCss } from "@/lib/tokens/css";
import { defaultTokens, fontIds } from "@/lib/tokens/tokens";

describe("stripForcedStates", () => {
  test("keeps the real selector and drops the forced one", () => {
    expect(
      stripForcedStates(
        '.a {\n  color: red;\n}\n\n/* Why. */\n.a:hover:not(:disabled, [aria-disabled="true"]),\n.a[data-force-state="hover"] {\n  color: blue;\n}\n',
      ),
    ).toBe(
      '.a {\n  color: red;\n}\n\n/* Why. */\n.a:hover:not(:disabled, [aria-disabled="true"]) {\n  color: blue;\n}\n',
    );
  });

  test("drops a grid-only rule with its comment, and nothing around it", () => {
    expect(
      stripForcedStates(
        '.a {\n  top: 0;\n}\n\n/* Only for the grid. */\n.a[data-force-state="open"] ~ .b {\n  top: 1px;\n}\n\n.c {\n  top: 2px;\n}\n',
      ),
    ).toBe(".a {\n  top: 0;\n}\n\n.c {\n  top: 2px;\n}\n");
  });

  test("keeps every other selector in a list, at its indent", () => {
    expect(
      stripForcedStates(
        '@media print {\n  .a:hover,\n  .a[data-force-state="hover"],\n  .b:hover {\n    top: 0;\n  }\n}\n',
      ),
    ).toBe("@media print {\n  .a:hover,\n  .b:hover {\n    top: 0;\n  }\n}\n");
  });
});

describe.each(Object.entries(readSources()))("%s source", (id, source) => {
  test("holds nothing that only the lab needs", () => {
    expect(source.css).not.toContain("force-state");
    expect(source.tsx).not.toMatch(/force-state|@\/|\.\.\//);
    expect(source.tsx).toContain(`from "./${id}.module.css"`);
    expect(source.tsx + source.css).not.toContain("\u2014");
  });

  test("still has its hover and focus styles, and balanced braces", () => {
    expect(source.css).toMatch(/:hover/);
    expect(source.css).toMatch(/:focus-visible/);
    expect(source.css.split("{")).toHaveLength(source.css.split("}").length);
    expect(source.css).not.toMatch(/,\s*\{/);
  });

  test("every variable it uses is in tokens.css or in its own file", () => {
    const tokens = tokensToCss(defaultTokens, "copy");
    const all = `${tokens}\n${source.css}`;
    const used = [...source.css.matchAll(/var\((--[\w-]+)/g)].map((m) => m[1]);
    expect(used.length).toBeGreaterThan(5);
    for (const name of used) expect(all).toContain(`${name}:`);
  });
});

test("copied tokens name a real font and work with no data-theme", () => {
  for (const font of fontIds) {
    const css = tokensToCss({ ...defaultTokens, font }, "copy");
    expect(css).not.toContain("var(--font-");
    expect(css).toMatch(/--font-family: "[A-Z][\w ]+", system-ui, sans-serif;/);
    expect(css).toContain(':root,\n[data-theme="light"] {');
  }
});
