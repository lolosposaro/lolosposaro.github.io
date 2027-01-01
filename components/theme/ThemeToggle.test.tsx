import { render, screen, fireEvent } from "@testing-library/react";
import { beforeEach, expect, it } from "vitest";
import { ThemeToggle } from "./ThemeToggle";
import { STORAGE_KEY } from "./theme-constants";

beforeEach(() => {
  localStorage.clear();
  document.documentElement.removeAttribute("data-theme");
});

it("defaults to dark when nothing is stored", () => {
  render(<ThemeToggle />);
  expect(document.documentElement.dataset.theme).toBe("dark");
});

it("toggles to light and persists the choice", () => {
  render(<ThemeToggle />);
  fireEvent.click(screen.getByRole("button"));
  expect(document.documentElement.dataset.theme).toBe("light");
  expect(localStorage.getItem(STORAGE_KEY)).toBe("light");
});

it("reads a previously stored preference on mount", () => {
  localStorage.setItem(STORAGE_KEY, "light");
  render(<ThemeToggle />);
  expect(document.documentElement.dataset.theme).toBe("light");
});
