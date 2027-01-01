import { render, screen, fireEvent } from "@testing-library/react";
import { expect, it } from "vitest";
import { ExperienceEntry } from "./ExperienceEntry";
import { timelineEntries } from "@/data/timeline";
import type { TimelineEntryData } from "@/components/timeline/timeline-types";

function makeEntry(overrides: Partial<TimelineEntryData>): TimelineEntryData {
  return {
    id: "entry",
    category: "globant",
    title: "Title",
    context: "Context",
    dateStart: "2024-01",
    dateEnd: "present",
    bullets: ["Bullet"],
    tags: [],
    kind: "career",
    ...overrides,
  };
}

// The outer row's own opacity is tied to real scroll position (an
// entrance fade), which jsdom never computes — so these assertions
// check the stack panel's own opacity style directly, not ancestor
// visibility, to test hover/click/keyboard independently of that.
function stackOpacity(entryId: string) {
  return screen.getByTestId(`stack-${entryId}`).style.opacity;
}

it("reveals the tech stack on hover and on tap (mobile equivalent)", () => {
  const entry = makeEntry({ logoSrc: "/img/logos/example.png", tags: ["EKS", "Terraform"] });
  render(<ExperienceEntry entry={entry} />);
  expect(stackOpacity(entry.id)).toBe("0");
  fireEvent.mouseEnter(screen.getByTestId(`experience-${entry.id}`));
  expect(stackOpacity(entry.id)).toBe("1");
  fireEvent.mouseLeave(screen.getByTestId(`experience-${entry.id}`));
  expect(stackOpacity(entry.id)).toBe("0");
  fireEvent.click(screen.getByTestId(`experience-${entry.id}`));
  expect(stackOpacity(entry.id)).toBe("1");
});

it("renders the entry's real bullets, not just logo/title/tags", () => {
  const entry = makeEntry({ bullets: ["Migrated the thing", "Built the other thing"] });
  render(<ExperienceEntry entry={entry} />);
  expect(screen.getByText("Migrated the thing")).toBeInTheDocument();
  expect(screen.getByText("Built the other thing")).toBeInTheDocument();
});

it("is reachable and toggleable by keyboard, not just mouse/touch", () => {
  const entry = makeEntry({ tags: ["EKS"] });
  render(<ExperienceEntry entry={entry} />);
  const row = screen.getByTestId(`experience-${entry.id}`);
  expect(row).toHaveAttribute("role", "button");
  expect(row).toHaveAttribute("tabIndex", "0");
  expect(row).toHaveAttribute("aria-expanded", "false");
  fireEvent.keyDown(row, { key: "Enter" });
  expect(row).toHaveAttribute("aria-expanded", "true");
  expect(stackOpacity(entry.id)).toBe("1");
});

it("keeps British Airways as exactly one entry", () => {
  const ba = timelineEntries.find((e) => e.id === "british-airways");
  expect(ba).toBeTruthy();
  expect(timelineEntries.filter((e) => e.id.startsWith("british-airways")).length).toBe(1);
});
