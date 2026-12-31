import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const radio = (page: Page, name: string) =>
  page.getByRole("radio", { name, exact: true });
const search = (page: Page) => new URL(page.url()).search;

/** What a visitor sees of their choices. */
const view = (page: Page) =>
  page.evaluate(() => ({
    checked: [...document.querySelectorAll("input:checked")].map(
      (input) => (input as HTMLInputElement).value,
    ),
    values: [
      ...document.querySelectorAll<HTMLInputElement>(
        "aside input:not([type=radio]), aside select",
      ),
    ].map((input) => input.value),
    css: document.querySelector("style:not([data-href])")?.textContent,
    heading: document.querySelector("#states-heading")?.textContent,
    shown: [...document.querySelectorAll("[data-state] [data-theme]")].map(
      (band) => getComputedStyle(band).display,
    ),
  }));

test("change a token, switch component, copy code, and reload the link", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  await page.getByRole("button", { name: "Civic" }).click();
  await page.getByRole("slider", { name: "Corner radius" }).fill("13");
  await radio(page, "Text Field").check();
  await radio(page, "Dark").check();

  await page.getByRole("tab", { name: "Tokens" }).click();
  await page.getByRole("button", { name: "Copy" }).click();
  await expect(page.getByText("Copied tokens.css.")).toBeVisible();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toContain("--radius: 13px;");
  expect(copied).toContain("--color-accent: #1b4a9c;");

  await expect
    .poll(() => search(page))
    .toBe(
      "?component=text-field&accent=1b4a9c&neutral=cool&radius=13&border=3&font=public&motion=0&theme=dark",
    );

  const before = await view(page);
  const other = await context.newPage();
  await other.goto(page.url());
  // Hidden until the shared view is in place.
  await expect(
    other.getByRole("heading", { name: "Text Field states" }),
  ).toBeVisible();
  expect(await view(other)).toEqual(before);
});

test("Back leaves the page after many changes", async ({ page }) => {
  await page.goto("/icon.svg");
  await page.goto("/");
  for (const name of ["Civic", "Soft", "Dense"]) {
    await page.getByRole("button", { name }).click();
    await expect.poll(() => search(page)).toContain(`accent=`);
  }
  await page.goBack();
  expect(page.url()).toMatch(/icon\.svg$/);
});

test("a slider drag writes the address once, and Reset clears it", async ({
  page,
}) => {
  await page.goto("/?utm_source=portfolio#states-heading");
  await page.evaluate(() => {
    const original = history.replaceState.bind(history);
    const calls: string[] = [];
    Object.assign(window, { calls });
    history.replaceState = (data, unused, url) => {
      calls.push(String(url));
      original(data, unused, url);
    };
  });
  const slider = page.getByRole("slider", { name: "Corner radius" });
  await slider.focus();
  for (let i = 0; i < 8; i += 1) await slider.press("ArrowRight");
  await expect.poll(() => search(page)).toContain("radius=14");
  const calls = await page.evaluate(
    () => (window as unknown as { calls: string[] }).calls,
  );
  // Next writes the same address back once when it starts.
  const changes = calls.filter((url) => url.includes("radius="));
  expect(changes).toEqual(["/?utm_source=portfolio&radius=14#states-heading"]);

  await page.getByRole("button", { name: "Reset" }).click();
  await expect.poll(() => search(page)).toBe("?utm_source=portfolio");
});

test("a shared view never flashes the default first", async ({ page }) => {
  await page.addInitScript(() => {
    const seen: string[] = [];
    Object.assign(window, { seen });
    const record = () => {
      const heading = document.querySelector("#states-heading");
      if (heading && getComputedStyle(heading).visibility === "visible") {
        const color = getComputedStyle(
          document.querySelector("[data-theme]")!,
        ).getPropertyValue("--color-accent");
        seen.push(`${heading.textContent} ${color}`);
      }
      requestAnimationFrame(record);
    };
    requestAnimationFrame(record);
  });
  // Slow scripts, so there is plenty of time for a flash.
  await page.route("**/*.js", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    await route.continue();
  });
  await page.goto("/?component=button&accent=a33a5e");
  await expect(
    page.getByRole("heading", { name: "Button states" }),
  ).toBeVisible();
  await page.waitForTimeout(100);
  const seen = await page.evaluate(
    () => (window as unknown as { seen: string[] }).seen,
  );
  expect([...new Set(seen)]).toEqual(["Button states #a33a5e"]);
});

test("still shows the page if the scripts never load", async ({ page }) => {
  await page.route("**/*.js", (route) => route.abort());
  await page.goto("/?radius=12");
  const heading = page.getByRole("heading", { name: "Component State Lab" });
  await expect(heading).toBeHidden();
  await expect(heading).toBeVisible({ timeout: 6000 });
});

test("a broken link shows the default view and logs nothing", async ({
  page,
}) => {
  const messages: string[] = [];
  page.on("console", (message) => messages.push(message.text()));
  page.on("pageerror", (error) => messages.push(error.message));
  await page.goto("/");
  const normal = await view(page);
  await page.goto(
    "/?component=dialog&accent=%3Cimg%3E&radius=900&motion=-5&theme=x&font=",
    { waitUntil: "networkidle" },
  );
  expect(await view(page)).toEqual(normal);
  expect(messages).toEqual([]);
});

test.describe("code panel", () => {
  test("selects the code when the clipboard is blocked", async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "clipboard", { value: undefined });
    });
    await page.goto("/");
    await page.getByRole("button", { name: "Copy" }).click();
    await expect(
      page.getByText("Press Ctrl+C or Cmd+C to copy."),
    ).toBeVisible();
    const code = (await page.getByRole("tabpanel").textContent()) ?? "";
    // Browsers leave out the last line break of a selection.
    expect(await page.evaluate(() => getSelection()?.toString())).toBe(
      code.trimEnd(),
    );
  });

  test("keeps the chosen tab when the component changes", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("tab", { name: "Styles" }).click();
    await expect(page.getByText("combobox.module.css")).toBeVisible();
    await radio(page, "Button").check();
    await expect(page.getByText("button.module.css")).toBeVisible();
  });

  test("a token change leaves the specimens and code alone", async ({
    page,
  }) => {
    // React sets up its inputs first, which would count as changes.
    await page.goto("/", { waitUntil: "networkidle" });
    await page.evaluate(() => {
      const changes: string[] = [];
      Object.assign(window, { changes });
      new MutationObserver((records) => {
        for (const { target } of records) changes.push(target.nodeName);
      }).observe(document.querySelector("main")!, {
        subtree: true,
        childList: true,
        attributes: true,
        characterData: true,
      });
    });
    await page.getByRole("slider", { name: "Corner radius" }).fill("20");
    await expect.poll(() => search(page)).toContain("radius=20");
    expect(
      await page.evaluate(
        () => (window as unknown as { changes: string[] }).changes,
      ),
    ).toEqual([]);
  });

  test("has no axe violations, and fits at 320px", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await page.goto("/");
    for (const name of ["Component", "Styles", "Tokens"]) {
      await page.getByRole("tab", { name }).click();
      const copy = page.getByRole("button", { name: "Copy" });
      const gap = async () => {
        const button = await copy.boundingBox();
        const code = await page.getByRole("tabpanel").boundingBox();
        return code && button && code.y - button.y;
      };
      const before = await gap();
      await copy.click();
      await expect(page.getByText(/^(Copied|Press Ctrl)/)).toBeVisible();
      expect(await gap()).toBe(before);
      const { violations } = await new AxeBuilder({ page })
        .include("main > section:last-child")
        .analyze();
      expect(violations, name).toEqual([]);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(320);
    }
  });
});
