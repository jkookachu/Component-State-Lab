import { execFile } from "node:child_process";
import { mkdtemp, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { showTilesAtFullSize } from "./full-size";
// Already here as part of Vitest.
import { build, preview, type PreviewServer } from "vite";

const components = [
  { id: "button", name: "Button" },
  { id: "text-field", name: "Text Field" },
  { id: "combobox", name: "Combobox" },
  { id: "file-upload", name: "File Upload" },
];

/** The same props as these grid cells use. */
const app = `
import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import { Button } from "./button";
import { Combobox, type ComboboxOption } from "./combobox";
import { FileUpload } from "./file-upload";
import { TextField } from "./text-field";
import "./tokens.css";

const all = ["Lima, Peru", "Lisbon, Portugal"].map((label) => ({ id: label, label }));
const nothing = () => {};
const receipt = {
  label: "Receipt",
  helpText: "PDF, JPG, or PNG. Up to 5 MB.",
  onSelect: nothing,
  onRemove: nothing,
};
const file = { name: "team-lunch.pdf", size: 1_240_000 };

function Live() {
  const [value, setValue] = useState<ComboboxOption | null>(null);
  const [text, setText] = useState("");
  return (
    <Combobox
      label="Live"
      value={value}
      onChange={setValue}
      onSearch={setText}
      options={all.filter(({ label }) => label.includes(text))}
    />
  );
}

const city = { label: "City", helpText: "Where your team meets most often.", value: null, onChange: nothing, onSearch: nothing, options: [] };
const user = { label: "Username", helpText: "Lowercase letters, numbers, and hyphens." };

const cells = (
  <>
    <div id="button-default"><Button>Save changes</Button><Button variant="secondary">Save draft</Button><Button variant="quiet">Cancel</Button></div>
    <div id="button-loading"><Button loading>Save changes</Button></div>
    <div id="text-field-default"><TextField {...user} /></div>
    <div id="text-field-error"><TextField {...user} defaultValue="Mika Tan" errorText="Remove the space and capital letters." /></div>
    <div id="text-field-disabled"><TextField {...user} helpText="Only an admin can change this." defaultValue="mika-tan" disabled /></div>
    <div id="combobox-default"><Combobox {...city} /></div>
    <div id="combobox-error"><Combobox {...city} defaultText="li" errorText="Could not load cities." onRetry={nothing} /></div>
    <div id="file-upload-default"><FileUpload {...receipt} file={null} /></div>
    <div id="file-upload-loading"><FileUpload {...receipt} file={file} progress={45} /></div>
    <div id="file-upload-success"><FileUpload {...receipt} file={file} successText="Receipt uploaded." /></div>
  </>
);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Live />
    <div className="light">{cells}</div>
    <div className="dark" data-theme="dark">{cells}</div>
  </StrictMode>,
);
`;

const cells = [...app.matchAll(/<div id="([\w-]+)-([a-z]+)"/g)].map(
  (match) => ({
    component: match[1]!,
    state: match[2]!,
  }),
);

/** Copies all three files from the page, the way a visitor would. */
async function copyFiles(page: Page, folder: string) {
  for (const { id, name } of components) {
    await page.getByRole("radio", { name, exact: true }).check();
    for (const [tab, fileName] of [
      ["Component", `${id}.tsx`],
      ["Styles", `${id}.module.css`],
      ["Tokens", "tokens.css"],
    ] as const) {
      await page.getByRole("tab", { name: tab, exact: true }).click();
      await page.getByRole("button", { name: "Copy", exact: true }).click();
      await expect(page.getByText(`Copied ${fileName}.`)).toBeVisible();
      const code = await page.evaluate(() => navigator.clipboard.readText());
      await writeFile(path.join(folder, fileName), code);
    }
  }
}

/** The new project has not loaded the font, and line heights depend on it. */
const sameFont = {
  content: "[data-theme], :root { --font-family: sans-serif !important; }",
};

/** How every visible part looks. Widths depend on the container, so not those. */
const look = (cell: Locator) =>
  cell.evaluate((root) =>
    [...root.querySelectorAll("*")]
      .filter((element) => {
        const { width, height } = element.getBoundingClientRect();
        return width > 1 && height > 1 && !element.closest("svg > *");
      })
      .map((element) => {
        const style = getComputedStyle(element);
        return [
          element.tagName,
          style.color,
          style.backgroundColor,
          style.border,
          style.borderRadius,
          style.padding,
          style.margin,
          style.fontSize,
          style.fontWeight,
          style.lineHeight,
          // A moving spinner fades in and out, so it never holds still.
          element.getAnimations().length > 0 ? "moving" : style.opacity,
          Math.round(element.getBoundingClientRect().height),
        ].join(" | ");
      }),
  );

test("copied code builds and looks the same in a new React project", async ({
  page,
  context,
  baseURL,
}) => {
  test.setTimeout(60_000);
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.emulateMedia({ reducedMotion: "reduce" });
  const folder = await mkdtemp(path.join(tmpdir(), "copied-code-"));
  let server: PreviewServer | undefined;

  try {
    await page.goto("/?accent=a33a5e&radius=13&border=2&theme=both");
    await copyFiles(page, folder);
    await writeFile(path.join(folder, "main.tsx"), app);
    await writeFile(
      path.join(folder, "index.html"),
      '<!doctype html><html lang="en"><title>New project</title><div id="root"></div><script type="module" src="./main.tsx"></script></html>',
    );
    await writeFile(
      path.join(folder, "tsconfig.json"),
      JSON.stringify({
        compilerOptions: {
          strict: true,
          noEmit: true,
          jsx: "react-jsx",
          module: "esnext",
          moduleResolution: "bundler",
          target: "es2022",
          skipLibCheck: true,
          types: ["vite/client"],
        },
        include: ["*.tsx"],
      }),
    );
    await symlink(
      path.join(process.cwd(), "node_modules"),
      path.join(folder, "node_modules"),
    );

    await test.step("passes a strict type check and builds", async () => {
      const tsc = path.join(process.cwd(), "node_modules/typescript/bin/tsc");
      const [types] = await Promise.all([
        promisify(execFile)(process.execPath, [tsc, "-p", folder]).then(
          () => "",
          (error: { stdout: string }) => error.stdout,
        ),
        build({ root: folder, configFile: false, logLevel: "error" }),
      ]);
      expect(types).toBe("");
    });

    server = await preview({
      root: folder,
      configFile: false,
      logLevel: "error",
      preview: { port: 0, host: "127.0.0.1" },
    });
    const url = server.resolvedUrls?.local[0];
    if (!url) throw new Error("The new project did not start.");

    const fresh = await context.newPage();
    const problems: string[] = [];
    fresh.on("console", (message) => problems.push(message.text()));
    fresh.on("pageerror", (error) => problems.push(error.message));
    await fresh.emulateMedia({ reducedMotion: "reduce" });
    await fresh.goto(url);
    await fresh.addStyleTag(sameFont);

    await test.step("looks the same as the grid", async () => {
      expect(cells).toHaveLength(10);
      for (const { component, state } of cells) {
        await page.goto(
          `${baseURL}/?component=${component}&accent=a33a5e&radius=13&border=2&theme=both`,
        );
        await page.addStyleTag(sameFont);
        await showTilesAtFullSize(page);
        for (const theme of ["light", "dark"]) {
          const original = page
            .locator(`[data-state="${state}"] [data-theme="${theme}"]`)
            .locator("[inert]");
          const copy = fresh.locator(`.${theme} #${component}-${state}`);
          const parts = await look(copy);
          expect(parts.length).toBeGreaterThan(0);
          // Some cells hold extra examples or a lab wrapper around the first.
          // Retries, because React may still be starting.
          await expect(async () => {
            const originals = await look(original);
            const different = parts.filter((part) => !originals.includes(part));
            expect(different, `${component} ${state} ${theme}`).toEqual([]);
          }).toPass({ timeout: 5000 });
        }
      }
    });

    await test.step("hover, focus, and the keyboard still work", async () => {
      const button = fresh.locator(".light #button-default button").first();
      const fill = () =>
        button.evaluate((element) => getComputedStyle(element).backgroundColor);
      const rest = await fill();
      await button.hover();
      expect(await fill()).not.toBe(rest);

      const live = fresh.getByRole("combobox", { name: "Live" });
      await live.focus();
      expect(
        await live.evaluate(
          (element) => getComputedStyle(element).outlineStyle,
        ),
      ).toBe("solid");
      await live.press("ArrowDown");
      await live.press("ArrowDown");
      await live.press("Enter");
      await expect(live).toHaveValue("Lisbon, Portugal");
    });

    // The favicon is not part of the copied code.
    expect(problems.filter((text) => !text.includes("404"))).toEqual([]);
  } finally {
    await server?.close();
    await rm(folder, { recursive: true, force: true });
  }
});
