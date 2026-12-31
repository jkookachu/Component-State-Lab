import { paramNames } from "./url-state";

/**
 * Runs before the first paint. The page is static, so its HTML always shows
 * the defaults. When a link holds other choices, this hides the page until
 * React has applied them, so nobody sees the wrong view flash by.
 */
export const restoreScript = `if(/[?&](${paramNames.join("|")})=/.test(location.search))document.documentElement.dataset.restoring=""`;
