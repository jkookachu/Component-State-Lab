/** Splits on commas, but not on the ones inside :is(...) or [...]. */
function splitSelectors(text: string): string[] {
  const selectors: string[] = [];
  let depth = 0;
  let current = "";
  for (const character of text) {
    if (character === "(" || character === "[") depth += 1;
    if (character === ")" || character === "]") depth -= 1;
    if (character === "," && depth === 0) {
      selectors.push(current);
      current = "";
    } else {
      current += character;
    }
  }
  return [...selectors, current].map((selector) => selector.trim());
}

/**
 * Removes the selectors that only the state grid needs. A rule with no other
 * selector goes away, together with the comment above it.
 */
export function stripForcedStates(css: string): string {
  // The innermost rules, so this also reaches inside @media.
  const rule = /((?:\s|\/\*[\s\S]*?\*\/)*)([^{}]+?)(\s*\{[^{}]*\})/g;
  return css
    .replace(rule, (whole, before: string, selectors: string, body: string) => {
      if (!selectors.includes("[data-force-state")) return whole;
      const kept = splitSelectors(selectors).filter(
        (selector) => !selector.includes("[data-force-state"),
      );
      if (kept.length === 0) return "";
      const indent = /[^\n]*$/.exec(before)?.[0] ?? "";
      return `${before}${kept.join(`,\n${indent}`)}${body}`;
    })
    .trimStart();
}
