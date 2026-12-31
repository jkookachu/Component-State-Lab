import { describe, expect, test } from "vitest";
import { componentIds, componentStates } from "@/content/states";
import { presetIds, presets } from "@/lib/tokens/tokens";
import {
  defaultLabState,
  parseLabState,
  themeViews,
  writeLabState,
  type LabState,
} from "@/lib/url-state/url-state";

describe("round trip", () => {
  test("every component, preset, and theme view survives", () => {
    for (const component of componentIds) {
      for (const id of presetIds) {
        for (const view of [...themeViews, null]) {
          const state: LabState = {
            component,
            tokens: presets[id].tokens,
            view,
            held: "default",
          };
          expect(parseLabState(writeLabState(state))).toEqual(state);
        }
      }
    }
  });

  test("defaults need no query string", () => {
    expect(writeLabState(defaultLabState)).toBe("");
    expect(parseLabState("")).toEqual(defaultLabState);
  });

  test("stores only what changed, in readable form", () => {
    expect(
      writeLabState({
        component: "button",
        tokens: { ...defaultLabState.tokens, accent: "#1b4a9c", radius: 0 },
        view: "dark",
        held: "loading",
      }),
    ).toBe("?component=button&accent=1b4a9c&radius=0&theme=dark&state=loading");
  });

  test("leaves other parameters alone, and removes ours on reset", () => {
    const search = "?utm_source=portfolio&radius=12&accent=ffffff";
    expect(writeLabState(defaultLabState, search)).toBe(
      "?utm_source=portfolio",
    );
  });
});

test("every state of every component can be linked to", () => {
  for (const component of componentIds) {
    for (const { id } of componentStates[component].shown) {
      const search = `?component=${component}&state=${id}`;
      expect(parseLabState(search).held, search).toBe(id);
      expect(writeLabState(parseLabState(search))).toBe(
        component === "combobox" ? `?state=${id}` : search,
      );
    }
  }
});

describe("input that is not valid falls back to the default", () => {
  test.each([
    ["component=dialog"],
    ["component=__proto__"],
    ["component=toString"],
    ["component=Button"],
    ["accent=red"],
    ["accent=12345"],
    ["accent=0d6670;}body{display:none"],
    ["accent=%3Cscript%3E"],
    ["neutral=pink"],
    ["radius=25"],
    ["radius=-1"],
    ["radius=6.5"],
    ["radius=1e1"],
    ["radius=0x10"],
    ["radius="],
    ["radius=NaN"],
    ["radius=%206"],
    ["radius=99999999999999999999"],
    ["density=huge"],
    ["border=0"],
    ["border=4"],
    ["font=comic"],
    ["motion=401"],
    ["motion=155"],
    ["theme=sepia"],
    ["state=melting"],
    ["state=__proto__"],
    // Real states, but Combobox leaves them out.
    ["state=pressed"],
    ["state=drag-over"],
    ["%E0%A4%A"],
    ["&&==&?"],
  ])("%s", (query) => {
    expect(parseLabState(`?${query}`)).toEqual(defaultLabState);
  });

  test("one bad value does not spoil the good ones", () => {
    const state = parseLabState("?component=button&radius=900&border=3");
    expect(state.component).toBe("button");
    expect(state.tokens.radius).toBe(defaultLabState.tokens.radius);
    expect(state.tokens.borderWidth).toBe(3);
  });

  test("accepts short, uppercase, and # colors", () => {
    for (const accent of ["1AF", "11aaff", "%2311AAFF"]) {
      expect(parseLabState(`?accent=${accent}`).tokens.accent).toBe("#11aaff");
    }
  });
});
