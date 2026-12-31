import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { showTilesAtFullSize } from "./full-size";

const tryIt = (page: Page) => page.getByRole("region", { name: "Try it" });
const input = (page: Page) => tryIt(page).locator('input[type="file"]');
const cell = (page: Page, state: string, theme: string) =>
  page.locator(`[data-state="${state}"] [data-theme="${theme}"]`);

const good = {
  name: "team-lunch.pdf",
  mimeType: "application/pdf",
  buffer: Buffer.alloc(1_240_000),
};
const wrongType = {
  name: "team-lunch.docx",
  mimeType: "application/msword",
  buffer: Buffer.alloc(10),
};

/** The box (drop area or file row) and the message below it. */
const look = (area: Locator, index = 0) =>
  area
    .locator('input[type="file"] + div, [role="group"]')
    .nth(index)
    .evaluate((box) => {
      const read = (element: Element | null | undefined) => {
        if (!element) return null;
        const style = getComputedStyle(element);
        return [
          style.color,
          style.backgroundColor,
          `${style.borderTopStyle} ${style.borderTopWidth} ${style.borderTopColor}`,
          style.borderRadius,
          style.outline,
          style.fontWeight,
        ].join(" | ");
      };
      const field = box.closest("[data-theme] div:has(> [id$=label])");
      return {
        box: read(box),
        height: box.getBoundingClientRect().height,
        icon: read(box.querySelector("svg")),
        text: read(box.querySelector("span span")),
        bar: read(box.querySelector('[role="progressbar"] div')),
        message: read(field?.querySelector('[role="status"] span')),
      };
    });

async function dragEvent(
  page: Page,
  type: string,
  names: string[] = ["team-lunch.pdf"],
) {
  const dataTransfer = await page.evaluateHandle((fileNames) => {
    const data = new DataTransfer();
    for (const name of fileNames) data.items.add(new File(["x"], name));
    return data;
  }, names);
  await input(page).dispatchEvent(type, { dataTransfer });
}

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  // Playwright starts to catch file pickers a moment after the first listener
  // is added. Adding it with the key press misses some, even on a plain input.
  page.on("filechooser", () => {});
  await page.goto("/", { waitUntil: "networkidle" });
  await page.getByRole("radio", { name: "File Upload" }).check();
  await showTilesAtFullSize(page);
});

for (const theme of ["light", "dark"] as const) {
  test(`grid specimens match the live component, ${theme}`, async ({
    page,
  }) => {
    await page
      .getByRole("radio", { name: theme === "light" ? "Light" : "Dark" })
      .check();
    const matches = async (state: string, index = 0) =>
      expect(await look(tryIt(page)), `${state} ${index}`).toEqual(
        await look(cell(page, state, theme), index),
      );

    await page.mouse.move(0, 0);
    await matches("default");
    await input(page).hover();
    await matches("hover");
    await page.mouse.move(0, 0);
    await page.keyboard.press("Shift");
    await input(page).focus();
    await matches("focus-visible");
    await input(page).blur();
    await dragEvent(page, "dragover");
    await matches("drag-over");
    await dragEvent(page, "dragleave");
    await matches("default");

    await dragEvent(page, "drop", ["notes.docx"]);
    await expect(tryIt(page).getByText(/will not work/)).toBeVisible();
    await matches("error", 0);

    await page.getByRole("radio", { name: "Fails" }).check();
    await input(page).setInputFiles(good);
    await matches("loading");
    await expect(tryIt(page).getByText(/stopped partway/)).toBeVisible();
    await matches("error", 1);
    await tryIt(page).getByRole("button", { name: "Try again" }).click();
    await expect(tryIt(page).getByText("Receipt uploaded.")).toBeVisible();
    await matches("success");
  });
}

for (const way of ["click", "Enter", "Space"]) {
  test(`${way} opens the file picker`, async ({ page }) => {
    const area = tryIt(page).locator('input[type="file"] + div');
    const box = await area.boundingBox();
    if (!box) throw new Error("The drop area is not on the page.");
    await input(page).focus();
    const [chooser] = await Promise.all([
      page.waitForEvent("filechooser", { timeout: 5000 }),
      // Near a corner, because the whole area should work.
      way === "click"
        ? page.mouse.click(box.x + 8, box.y + 8)
        : page.keyboard.press(way),
    ]);
    expect(chooser.isMultiple()).toBe(false);
  });
}

test("works from the keyboard from start to finish", async ({ page }) => {
  await input(page).focus();
  const [chooser] = await Promise.all([
    page.waitForEvent("filechooser"),
    page.keyboard.press("Enter"),
  ]);
  await chooser.setFiles(good);
  const cancel = tryIt(page).getByRole("button", { name: /^Cancel upload/ });
  await expect(cancel).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(input(page)).toBeFocused();
});

test("dropping a file uploads it, and sends nothing", async ({ page }) => {
  const requests: string[] = [];
  page.on("request", (request) => {
    // The browser asks for the tab icon whenever it likes.
    if (!request.url().includes("/icon.svg")) requests.push(request.url());
  });
  await dragEvent(page, "drop");
  await expect(tryIt(page).getByRole("progressbar")).toBeVisible();
  await expect(tryIt(page).getByText("Receipt uploaded.")).toBeVisible();
  expect(requests).toEqual([]);
});

test("dropping two files asks for one", async ({ page }) => {
  await dragEvent(page, "drop", ["a.pdf", "b.pdf"]);
  await expect(
    tryIt(page).getByText("Choose one file at a time."),
  ).toBeVisible();
});

test("no step of an upload moves the page", async ({ page }) => {
  for (const preset of ["Studio", "Soft", "Dense"]) {
    await page.getByRole("button", { name: preset }).click();
    const top = () =>
      page
        .getByRole("heading", { name: "File Upload states" })
        .evaluate((heading) => heading.getBoundingClientRect().top);
    const before = await top();
    await input(page).setInputFiles(wrongType);
    await expect(tryIt(page).getByText(/will not work/)).toBeVisible();
    expect(await top(), `${preset}, wrong type`).toBe(before);
    await input(page).setInputFiles(good);
    expect(await top(), `${preset}, uploading`).toBe(before);
    await expect(tryIt(page).getByText("Receipt uploaded.")).toBeVisible();
    expect(await top(), `${preset}, done`).toBe(before);
    await tryIt(page)
      .getByRole("button", { name: /^Remove/ })
      .click();
  }
});

test("a long name shortens in the middle at every width", async ({ page }) => {
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const result = await cell(page, "long-content", "light")
      .locator("[title]")
      .evaluate((name) => {
        const [start, end] = [...name.children] as HTMLElement[];
        const row = name.closest('[role="group"]')!.getBoundingClientRect();
        return {
          shortened: start!.scrollWidth > start!.clientWidth,
          end: end!.textContent,
          endFits:
            end!.scrollWidth <= end!.clientWidth + 1 &&
            end!.getBoundingClientRect().right < row.right,
          page: document.documentElement.scrollWidth - window.innerWidth,
        };
      });
    expect(result, `${width}px`).toEqual({
      shortened: true,
      end: "copy.pdf",
      endFits: true,
      page: 0,
    });
  }
});

test("a preset restyles every specimen", async ({ page }) => {
  await page.getByRole("button", { name: "Civic" }).click();
  const looks = await page
    .locator(
      '[data-state] input[type="file"] + div, [data-state] [role="group"]',
    )
    .evaluateAll((boxes) =>
      boxes.map((box) => {
        const style = getComputedStyle(box);
        return `${style.borderRadius} ${style.borderTopWidth} ${style.fontFamily.includes("Public")}`;
      }),
    );
  // Ten states, two of them errors, in two themes.
  expect(looks).toHaveLength(22);
  expect(new Set(looks)).toEqual(new Set(["0px 3px true"]));
});

test("screen readers get one clear name for the field", async ({ page }) => {
  await expect(input(page)).toHaveAccessibleName(
    "Receipt Choose a file or drop it here",
  );
  await expect(input(page)).toHaveAccessibleDescription(
    "PDF, JPG, or PNG. Up to 5 MB.",
  );
});

test("a pale accent is flagged where the accent is used, and can be fixed", async ({
  page,
}) => {
  await page.getByRole("textbox", { name: "Hex value" }).fill("#ffd400");
  const flagged = await page
    .locator("[data-state] p[data-problem]")
    .evaluateAll((badges) =>
      badges.map((badge) =>
        badge.closest("[data-state]")?.getAttribute("data-state"),
      ),
    );
  expect(flagged).toEqual([
    "default",
    "hover",
    "focus-visible",
    "drag-over",
    "loading",
    "error",
  ]);
  await page.getByRole("button", { name: "Fix it" }).click();
  await expect(page.getByText(/^Low contrast/)).toHaveCount(0);
});

test("touch screens get 44px buttons and no drop hint", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 320, height: 700 },
    hasTouch: true,
    isMobile: true,
  });
  const page = await context.newPage();
  await page.goto("/");
  await page.getByRole("radio", { name: "File Upload" }).check();
  await expect(tryIt(page).getByText("or drop it here")).toBeHidden();
  await input(page).setInputFiles(good);
  const box = await tryIt(page).getByRole("button").first().boundingBox();
  expect(box?.height).toBeGreaterThanOrEqual(44);
  expect(box?.width).toBeGreaterThanOrEqual(44);
  await context.close();
});

for (const preset of ["Studio", "Civic", "Soft", "Dense"]) {
  test(`no axe violations in any state, ${preset}`, async ({ page }) => {
    await page.getByRole("button", { name: preset }).click();
    await input(page).setInputFiles(wrongType);
    await page.evaluate(() =>
      document
        .querySelectorAll("[inert]")
        .forEach((element) => element.removeAttribute("inert")),
    );
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations).toEqual([]);
  });
}
