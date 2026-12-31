import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { componentIds, componentStates, type StateId } from "@/content/states";

const stage = (page: Page) => page.getByRole("region", { name: "Try it" });
const rail = (page: Page, name: string) =>
  stage(page).getByRole("radio", { name, exact: true });
const tile = (page: Page, state: string) =>
  page.locator(`[data-state="${state}"]`);
const edit = (page: Page) => page.getByRole("button", { name: "Edit" });
const dot = (page: Page, name: string) =>
  page.getByRole("slider", { name: `${name}, on the component` });

/** The stage says it, and exactly one tile is marked with it. */
async function expectState(page: Page, id: StateId) {
  await expect(page.locator("[data-state][data-current]")).toHaveCount(1);
  await expect(tile(page, id)).toHaveAttribute("data-current", "true");
  const name = await tile(page, id).locator("h3").innerText();
  await expect(stage(page).locator("[data-now]")).toHaveText(name);
}

async function drag(page: Page, handle: Locator, dx: number, dy: number) {
  const box = (await handle.boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + dx, y + dy, { steps: 5 });
  await page.mouse.up();
}

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
});

test.describe("names the live state", () => {
  test("Button", async ({ page }) => {
    await page.goto("/?component=button", { waitUntil: "networkidle" });
    const save = stage(page).getByRole("button", { name: "Save changes" });
    await expectState(page, "default");
    await save.hover();
    await expectState(page, "hover");
    await page.mouse.down();
    await expectState(page, "pressed");
    await page.mouse.up();
    await expectState(page, "loading");
    await page.mouse.move(0, 0);
    await expectState(page, "default");
    await page.keyboard.press("Tab");
    await save.focus();
    await expectState(page, "focus-visible");
    await save.blur();
    await expectState(page, "default");
  });

  test("Text Field", async ({ page }) => {
    await page.goto("/?component=text-field", { waitUntil: "networkidle" });
    const field = stage(page).getByRole("textbox");
    await field.hover();
    await expectState(page, "hover");
    await page.mouse.move(0, 0);
    await field.focus();
    await expectState(page, "focus-visible");
    await field.fill("studio");
    await field.blur();
    await expectState(page, "loading");
    await expectState(page, "error");
    await field.fill("mika-tan");
    await field.blur();
    await expectState(page, "success");
  });

  test("Combobox", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    const field = stage(page).getByRole("combobox");
    await field.fill("li");
    await expectState(page, "loading");
    await expectState(page, "open");
    await field.fill("Atlantis");
    await expectState(page, "empty");
    await field.fill("lisbon");
    await expectState(page, "open");
    await field.press("ArrowDown");
    await field.press("Enter");
    await field.blur();
    await expectState(page, "filled");
    await stage(page).getByRole("radio", { name: "Fails" }).check();
    await field.fill("li");
    await expectState(page, "error");
  });

  test("File Upload", async ({ page }) => {
    await page.goto("/?component=file-upload", { waitUntil: "networkidle" });
    const input = stage(page).locator('input[type="file"]');
    const file = (name: string, mimeType: string) => ({
      name,
      mimeType,
      buffer: Buffer.alloc(1_000_000),
    });
    const data = await page.evaluateHandle(() => {
      const transfer = new DataTransfer();
      transfer.items.add(new File(["x"], "a.pdf"));
      return transfer;
    });
    await input.dispatchEvent("dragover", { dataTransfer: data });
    await expectState(page, "drag-over");
    await input.dispatchEvent("dragleave", { dataTransfer: data });
    await expectState(page, "default");
    await input.setInputFiles(file("a.docx", "application/msword"));
    await expectState(page, "error");
    await input.setInputFiles(file("a.pdf", "application/pdf"));
    await expectState(page, "loading");
    await expectState(page, "success");
  });
});

test("the page holds still while the state changes", async ({ page }) => {
  for (const width of [390, 768, 1100, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const component of componentIds) {
      await page.goto(`/?component=${component}`, { waitUntil: "networkidle" });
      const top = () =>
        page
          .getByRole("heading", { name: / states$/ })
          .evaluate((heading) => heading.getBoundingClientRect().top);
      const before = await top();
      await stage(page).locator("button, input").first().hover();
      await expectState(page, "hover");
      expect(await top(), `${component} at ${width}px`).toBe(before);
    }
  }
});

test.describe("holds a state still", () => {
  test("from the row, a tile, or a link, and back to live", async ({
    page,
  }) => {
    await page.goto("/?component=text-field", { waitUntil: "networkidle" });
    await stage(page).getByRole("textbox").fill("mika");

    await rail(page, "Error").check();
    await expect(stage(page).getByText("Holding still")).toBeVisible();
    await expect(tile(page, "error").locator("h3 button")).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(page).toHaveURL(/state=error/);

    // The hit area covers the whole tile, specimens included.
    await tile(page, "disabled").click({ position: { x: 40, y: 80 } });
    await expect(rail(page, "Disabled")).toBeChecked();
    await expect(page).toHaveURL(/state=disabled/);

    await page.reload({ waitUntil: "networkidle" });
    await expect(rail(page, "Disabled")).toBeChecked();

    await page.getByRole("button", { name: "Go back to live" }).click();
    await expect(rail(page, "Live")).toBeChecked();
    await expect(edit(page)).toBeFocused();
    await expect(page).not.toHaveURL(/state=/);
  });

  test("and what was typed is still there after", async ({ page }) => {
    await page.goto("/?component=text-field", { waitUntil: "networkidle" });
    await stage(page).getByRole("textbox").fill("mika");
    await tile(page, "hover").locator("h3 button").click();
    await edit(page).click();
    await rail(page, "Live").check();
    await expect(stage(page).getByRole("textbox")).toHaveValue("mika");
  });

  test("until the component changes", async ({ page }) => {
    await page.goto("/?state=open", { waitUntil: "networkidle" });
    await page.getByRole("radio", { name: "Button" }).check();
    await expect(rail(page, "Live")).toBeChecked();
    await expect(page).toHaveURL(/\?component=button$/);
  });

  test("with arrow keys", async ({ page }) => {
    await page.goto("/?component=button", { waitUntil: "networkidle" });
    await rail(page, "Live").focus();
    await page.keyboard.press("ArrowRight");
    await expect(rail(page, "Default")).toBeChecked();
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("ArrowLeft");
    await expect(rail(page, "Long content")).toBeChecked();
    await expect(rail(page, "Long content")).toBeInViewport();
  });

  test("and a tile far down a phone brings the stage back", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/", { waitUntil: "networkidle" });
    await tile(page, "error").locator("h3 button").click();
    await expect(stage(page).getByText("Holding still")).toBeInViewport();
  });
});

test.describe("the stage stays in view on large screens", () => {
  for (const height of [704, 900]) {
    test(`at ${height}px tall, and never covers a focused tile`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1280, height });
      for (const component of componentIds) {
        const { shown } = componentStates[component];
        await page.goto(
          `/?component=${component}&density=roomy&border=3&font=plex`,
          { waitUntil: "networkidle" },
        );
        for (const { id } of shown) {
          const button = tile(page, id).locator("h3 button");
          await button.focus();
          await button.press("Enter");
          const [top, bottom, name] = await Promise.all([
            stage(page).evaluate((e) => e.getBoundingClientRect().top),
            stage(page).evaluate((e) => e.getBoundingClientRect().bottom),
            button.evaluate((e) => e.getBoundingClientRect().bottom),
          ]);
          const where = `${component} ${id}`;
          expect(top, where).toBeGreaterThanOrEqual(0);
          expect(bottom, where).toBeLessThan(height * 0.7);
          expect(name, where).toBeGreaterThan(bottom);
        }
      }
    });
  }
});

test("choosing a tile on a large screen keeps your place", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/", { waitUntil: "networkidle" });
  await page.evaluate(() => window.scrollTo(0, 500));
  const place = async () => (await tile(page, "open").boundingBox())!;
  const before = await place();
  await page.mouse.click(
    before.x + before.width / 2,
    before.y + before.height - 20,
  );
  await expect(rail(page, "Open")).toBeChecked();
  // The stage can grow, and the browser then scrolls to make up for it.
  expect(Math.abs((await place()).y - before.y)).toBeLessThan(1);
});

test("nothing shows through or blocks the stage as tiles pass behind", async ({
  page,
}) => {
  for (const component of componentIds) {
    await page.goto(`/?component=${component}`, { waitUntil: "networkidle" });
    for (let y = 100; y <= 1000; y += 100) {
      await page.evaluate((top) => window.scrollTo(0, top), y);
      const blocked = await stage(page).evaluate((section) => {
        const { left, right, top, bottom } = section.getBoundingClientRect();
        const found = new Set<string>();
        for (let x = left + 20; x < right; x += 40) {
          for (let y = Math.max(top, 0) + 10; y < bottom - 5; y += 20) {
            const hit = document.elementFromPoint(x, y);
            if (hit && !section.contains(hit)) found.add(hit.outerHTML);
          }
        }
        return [...found].map((html) => html.slice(0, 80));
      });
      expect(blocked, `${component} at ${y}px`).toEqual([]);
    }
  }
});

test.describe("handles", () => {
  test("drag to change the tokens everywhere", async ({ page }) => {
    await page.goto("/?component=button", { waitUntil: "networkidle" });
    await edit(page).click();

    await drag(page, dot(page, "Corner radius"), 24, 0);
    await expect(
      page.getByRole("slider", { name: "Corner radius", exact: true }),
    ).toHaveValue("14");
    await expect(
      tile(page, "hover").locator("[inert] button").first(),
    ).toHaveCSS("border-radius", "14px");
    await drag(page, dot(page, "Density"), 0, 24);
    await expect(page.getByRole("radio", { name: "Roomy" })).toBeChecked();
    await drag(page, dot(page, "Border width"), 46, 0);
    await expect(page).toHaveURL(/radius=14&density=roomy&border=3/);

    // Far past the end stops at the end.
    await drag(page, dot(page, "Corner radius"), -400, 0);
    await expect(dot(page, "Corner radius")).toHaveAttribute(
      "aria-valuenow",
      "0",
    );
    await stage(page).getByRole("button", { name: /^Font/ }).click();
    await expect(page).toHaveURL(/font=/);
    await stage(page).getByLabel("Accent").fill("#a33a5e");
    await expect(page.getByRole("textbox", { name: "Hex value" })).toHaveValue(
      "#a33a5e",
    );
  });

  test("work from the keyboard, and Escape ends editing", async ({ page }) => {
    await page.goto("/?component=combobox", { waitUntil: "networkidle" });
    await edit(page).click();
    const radius = dot(page, "Corner radius");
    await radius.focus();
    for (const [key, text] of [
      ["ArrowRight", "7px"],
      ["ArrowUp", "8px"],
      ["ArrowLeft", "7px"],
      ["Home", "0px"],
      ["ArrowDown", "0px"],
      ["End", "24px"],
    ] as const) {
      await radius.press(key);
      await expect(radius).toHaveAttribute("aria-valuetext", text);
    }
    await dot(page, "Density").press("ArrowLeft");
    await expect(dot(page, "Density")).toHaveAttribute(
      "aria-valuetext",
      "Compact",
    );
    await dot(page, "Density").press("Escape");
    await expect(edit(page)).toBeFocused();
    await expect(dot(page, "Density")).toHaveCount(0);
  });

  for (const [width, height, hasTouch] of [
    [1024, 768, false],
    [1100, 800, false],
    [1440, 900, false],
    [1024, 768, true],
    [1180, 820, true],
    [768, 1024, true],
    [320, 640, true],
  ] as const) {
    test(`keep every label and dot clear of the others at ${width}px, ${hasTouch ? "touch" : "mouse"}`, async ({
      browser,
    }) => {
      const context = await browser.newContext({
        viewport: { width, height },
        hasTouch,
        isMobile: hasTouch,
      });
      const page = await context.newPage();
      for (const component of componentIds) {
        for (const query of [
          "",
          "&density=roomy&radius=24&border=3&font=plex",
        ]) {
          await page.goto(`/?component=${component}${query}`, {
            waitUntil: "networkidle",
          });
          await edit(page).click();
          await expect(dot(page, "Density")).toBeVisible();
          const clashes = await stage(page).evaluate((section) => {
            const parts = [
              ...section.querySelectorAll(
                '[role="slider"], [class*="labels"] > *, [class*="hint"], [class*="actions"] button',
              ),
            ].map((e) => ({
              text: e.getAttribute("aria-label") ?? e.textContent,
              box: e.getBoundingClientRect(),
            }));
            const outer = section.getBoundingClientRect();
            return parts.flatMap((a, i) => [
              ...(a.box.left < outer.left || a.box.right > outer.right
                ? [`${a.text} is cut off`]
                : []),
              ...parts
                .slice(i + 1)
                .filter(
                  (b) =>
                    a.box.left < b.box.right &&
                    b.box.left < a.box.right &&
                    a.box.top < b.box.bottom &&
                    b.box.top < a.box.bottom,
                )
                .map((b) => `${a.text} is on ${b.text}`),
            ]);
          });
          expect(clashes, `${component}${query} at ${width}px`).toEqual([]);
        }
      }

      await context.close();
    });
  }
});

test("has no axe violations while holding or editing", async ({ page }) => {
  for (const theme of ["light", "dark"]) {
    for (const component of componentIds) {
      await page.goto(`/?component=${component}&state=error&theme=${theme}`, {
        waitUntil: "networkidle",
      });
      if (component === "button") await rail(page, "Hover").check();
      const scan = async () =>
        (await new AxeBuilder({ page }).analyze()).violations.map(
          ({ id, nodes }) => `${id}: ${nodes[0]?.html}`,
        );
      expect(await scan(), `${component} ${theme} held`).toEqual([]);
      await edit(page).click();
      await expect(dot(page, "Density")).toBeVisible();
      expect(await scan(), `${component} ${theme} editing`).toEqual([]);
    }
  }
});
