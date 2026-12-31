import type { Page } from "@playwright/test";

/**
 * Tiles are narrow and draw their specimens at 75%. This gives them full size
 * and width, so they can be measured against the live component. Call it again after each page load.
 */
export async function showTilesAtFullSize(page: Page) {
  await page.addStyleTag({
    content: `[data-state] [inert] { zoom: 1 !important; }
      :has(> [data-state]) { grid-template-columns: repeat(auto-fill, minmax(min(22rem, 100%), 1fr)) !important; }`,
  });
}
