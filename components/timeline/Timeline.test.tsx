import { render, screen, fireEvent } from "@testing-library/react";
import { expect, it } from "vitest";
import { Timeline } from "./Timeline";
import type { TimelineEntryData } from "./timeline-types";

function makeEntry(overrides: Partial<TimelineEntryData>): TimelineEntryData {
  return {
    id: "entry",
    category: "globant",
    kind: "career",
    title: "Title",
    context: "Context",
    dateStart: "2024-01",
    dateEnd: "present",
    bullets: ["Bullet"],
    tags: [],
    ...overrides,
  };
}

it("dims non-matching entries instead of removing them", () => {
  const entries = [
    makeEntry({ id: "a", category: "globant" }),
    makeEntry({ id: "b", category: "homelab" }),
  ];
  render(<Timeline entries={entries} />);
  fireEvent.click(screen.getByRole("button", { name: /globant/i }));
  expect(screen.getByTestId("experience-a")).not.toHaveClass("opacity-30");
  expect(screen.getByTestId("experience-b")).toHaveClass("opacity-30");
  expect(screen.getAllByTestId(/^experience-/)).toHaveLength(2);
});
