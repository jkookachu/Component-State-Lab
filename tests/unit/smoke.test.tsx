import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import Page from "@/app/page";

test("renders the tool name", () => {
  render(<Page />);
  expect(
    screen.getByRole("heading", { level: 1, name: "Component State Lab" }),
  ).toBeInTheDocument();
});
