import { expect, test } from "@playwright/test";

type ShiftWindow = Window & { shifts: number[] };

for (const [name, viewport] of [
  ["wide", { width: 1280, height: 800 }],
  ["narrow", { width: 390, height: 844 }],
] as const) {
  test(`late fonts do not move the page on a ${name} screen`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.addInitScript(() => {
      const shifts: number[] = [];
      Object.assign(window, { shifts });
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          shifts.push((entry as PerformanceEntry & { value: number }).value);
        }
      }).observe({ type: "layout-shift", buffered: true });
    });
    await page.route("**/*.woff2", async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 600));
      await route.continue();
    });
    await page.goto("/", { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(200);
    const shifts = await page.evaluate(
      () => (window as unknown as ShiftWindow).shifts,
    );
    expect(shifts.reduce((sum, shift) => sum + shift, 0)).toBeLessThan(0.02);
  });

  test(`changing components moves nothing above them on a ${name} screen`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto("/", { waitUntil: "networkidle" });
    const layout = async () => ({
      picker: await page.getByRole("radio", { name: "Button" }).boundingBox(),
      demo: await page.getByRole("heading", { name: "Try it" }).boundingBox(),
      theme: (await page.getByRole("radio", { name: "Dark" }).boundingBox())?.x,
      width: await page.evaluate(() => document.body.clientWidth),
    });
    const before = await layout();
    for (const component of ["Button", "Text Field", "File Upload"]) {
      await page.getByRole("radio", { name: component }).check();
      expect(await layout(), component).toEqual(before);
    }
    // Bold text is wider, so the other choices could shift.
    for (const view of ["Both", "Light"]) {
      await page.getByRole("radio", { name: view }).check();
      expect(await layout(), view).toEqual(before);
    }
  });
}

test("nothing is logged while someone uses all four components", async ({
  page,
}) => {
  const messages: string[] = [];
  page.on("console", (message) => messages.push(message.text()));
  page.on("pageerror", (error) => messages.push(error.message));
  await page.goto("/", { waitUntil: "networkidle" });
  const demo = page.getByRole("region", { name: "Try it" });

  await demo.getByRole("combobox").fill("li");
  await demo.getByRole("option").first().click();
  await page.getByRole("radio", { name: "Button" }).check();
  await demo.getByRole("button", { name: "Save changes" }).click();
  await page.getByRole("radio", { name: "Text Field" }).check();
  await demo.getByRole("textbox").fill("studio");
  await demo.getByRole("textbox").blur();
  await expect(demo.getByText(/is taken/)).toBeVisible();
  await page.getByRole("radio", { name: "File Upload" }).check();
  await demo.locator('input[type="file"]').setInputFiles({
    name: "a.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from("a"),
  });
  await page.getByRole("button", { name: "Surprise me" }).click();
  await page.getByRole("radio", { name: "Dark" }).check();
  await expect(demo.getByText("Receipt uploaded.")).toBeVisible();
  expect(messages).toEqual([]);
});

test("a visitor with no mouse can change a token and use the component", async ({
  page,
}) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const demo = page.getByRole("region", { name: "Try it" });
  const tabTo = async (selector: string) => {
    for (let i = 0; i < 25; i += 1) {
      await page.keyboard.press("Tab");
      const here = await page.evaluate(
        (wanted) => document.activeElement?.matches(wanted),
        selector,
      );
      if (here) return;
    }
    throw new Error(`Tab never reached ${selector}.`);
  };
  await tabTo("[aria-label=Presets] button");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(demo.getByRole("combobox")).toHaveCSS("border-radius", "0px");
  await tabTo("[role=combobox]");
  await page.keyboard.type("lis");
  await expect(demo.getByRole("option", { name: /Lisbon/ })).toBeVisible();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(demo.getByRole("combobox")).toHaveValue("Lisbon, Portugal");
});
