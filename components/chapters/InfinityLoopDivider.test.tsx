import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { InfinityLoopDivider } from "./InfinityLoopDivider";

it("links to GitHub as the primary, full-shape target", () => {
  render(<InfinityLoopDivider />);
  const github = screen.getByRole("link", { name: "GitHub" });
  expect(github).toHaveAttribute("href", "https://github.com/lolosposaro");
});

it("links to LinkedIn as a separate, independently focusable target (not nested in the GitHub link)", () => {
  render(<InfinityLoopDivider />);
  const github = screen.getByRole("link", { name: "GitHub" });
  const linkedin = screen.getByRole("link", { name: "LinkedIn" });
  expect(linkedin).toHaveAttribute("href", "https://www.linkedin.com/in/lorenzo-sposaro-85b9b2180/");
  expect(github.contains(linkedin)).toBe(false);
  expect(linkedin.contains(github)).toBe(false);
});

it("keeps the LinkedIn link visible when keyboard-focused, not only on mouse hover", () => {
  render(<InfinityLoopDivider />);
  const linkedin = screen.getByRole("link", { name: "LinkedIn" });
  expect(linkedin).toHaveClass("focus-visible:opacity-100");
});
