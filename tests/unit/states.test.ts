import { describe, expect, test } from "vitest";
import { componentStates, stateNames } from "@/content/states";

describe.each(Object.values(componentStates))("$name states", (component) => {
  const shown = component.shown.map(({ id }) => id);
  const leftOut = component.leftOut.map(({ id }) => id);

  test("every state is either shown or left out with a reason, once", () => {
    expect([...shown, ...leftOut].sort()).toEqual(
      Object.keys(stateNames).sort(),
    );
  });

  test("copy has no em dashes", () => {
    expect(JSON.stringify(component)).not.toContain("\u2014");
  });
});
