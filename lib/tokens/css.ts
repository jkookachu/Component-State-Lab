import { deriveColors } from "./derive-colors";
import { themes, type Density, type FontId, type Tokens } from "./tokens";

const densityVariables: Record<Density, Record<string, string>> = {
  compact: {
    "--control-height": "2rem",
    "--control-padding-x": "0.75rem",
    "--control-padding-y": "0.25rem",
    "--control-font-size": "0.875rem",
  },
  default: {
    "--control-height": "2.5rem",
    "--control-padding-x": "1rem",
    "--control-padding-y": "0.5rem",
    "--control-font-size": "0.9375rem",
  },
  roomy: {
    "--control-height": "3rem",
    "--control-padding-x": "1.25rem",
    "--control-padding-y": "0.6875rem",
    "--control-font-size": "1rem",
  },
};

/** The variables are set by next/font in the root layout. */
export const fonts: Record<FontId, { name: string; family: string }> = {
  hanken: {
    name: "Hanken Grotesk",
    family: "var(--font-hanken), system-ui, sans-serif",
  },
  public: {
    name: "Public Sans",
    family: "var(--font-public), system-ui, sans-serif",
  },
  nunito: {
    name: "Nunito",
    family: "var(--font-nunito), system-ui, sans-serif",
  },
  plex: {
    name: "IBM Plex Sans",
    family: "var(--font-plex), system-ui, sans-serif",
  },
};

const toVariableName = (name: string) =>
  `--color-${name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`;

function rule(selector: string, variables: Record<string, string>) {
  const lines = Object.entries(variables).map(
    ([name, value]) => `  ${name}: ${value};`,
  );
  return `${selector} {\n${lines.join("\n")}\n}`;
}

const copyNote = (font: string) => `/*
 * Load ${font} yourself, or it falls back to the system font.
 * Set data-theme="dark" on any element to make everything in it dark.
 * Use var(--color-surface) as the background. Contrast was checked on it.
 */`;

/**
 * Every token as CSS variables, scoped by data-theme.
 *
 * "page" is what this site runs on. "copy" is the same for someone else's
 * project: it also works with no data-theme, and it names the font directly,
 * because the font variables exist only here.
 */
export function tokensToCss(
  tokens: Tokens,
  target: "page" | "copy" = "page",
): string {
  const isCopy = target === "copy";
  const font = fonts[tokens.font];
  const shared = rule(isCopy ? ":root" : "[data-theme]", {
    "--font-family": isCopy
      ? `"${font.name}", system-ui, sans-serif`
      : font.family,
    "--radius": `${tokens.radius}px`,
    "--border-width": `${tokens.borderWidth}px`,
    ...densityVariables[tokens.density],
    "--motion-duration": `${tokens.motion}ms`,
  });

  const perTheme = themes.map((theme) => {
    const colors = deriveColors(tokens.accent, tokens.neutral, theme);
    const selector = `[data-theme="${theme}"]`;
    const isDefault = isCopy && theme === "light";
    return rule(isDefault ? `:root,\n${selector}` : selector, {
      "color-scheme": theme,
      ...Object.fromEntries(
        Object.entries(colors).map(([name, value]) => [
          toVariableName(name),
          value,
        ]),
      ),
    });
  });

  const rules = [shared, ...perTheme].join("\n\n");
  return isCopy ? `${copyNote(font.name)}\n\n${rules}\n` : rules;
}
