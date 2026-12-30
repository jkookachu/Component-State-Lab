import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

// jsdom has no matchMedia. Nothing matches unless a test says otherwise.
vi.stubGlobal("matchMedia", (query: string) => ({
  matches: false,
  media: query,
  addEventListener: () => {},
  removeEventListener: () => {},
}));

// jsdom has no layout, so there is nothing to scroll.
Element.prototype.scrollIntoView = vi.fn();

afterEach(cleanup);
