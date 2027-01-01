import { render, screen, fireEvent } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { EntryScreen } from "./EntryScreen";

it("calls onEnter when either entry option is clicked, with no audio side effect", () => {
  const onEnter = vi.fn();
  render(<EntryScreen onEnter={onEnter} />);
  fireEvent.click(screen.getByRole("button", { name: /without/i }));
  expect(onEnter).toHaveBeenCalledTimes(1);
});

it("calling the 'with sound' option behaves identically (no audio is implemented)", () => {
  const onEnter = vi.fn();
  render(<EntryScreen onEnter={onEnter} />);
  fireEvent.click(screen.getByRole("button", { name: /with sound/i }));
  expect(onEnter).toHaveBeenCalledTimes(1);
  expect(document.querySelector("audio")).not.toBeInTheDocument();
});
