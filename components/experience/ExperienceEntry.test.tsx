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

it("reveals the tech stack on hover and on tap (mobile equivalent)", () => {
  const entry = makeEntry({ logoSrc: "/img/logos/example.png", tags: ["EKS", "Terraform"] });
  render(<ExperienceEntry entry={entry} />);
  expect(screen.queryByText("EKS")).not.toBeVisible();
  fireEvent.mouseEnter(screen.getByTestId(`experience-${entry.id}`));
  expect(screen.getByText("EKS")).toBeVisible();
  fireEvent.mouseLeave(screen.getByTestId(`experience-${entry.id}`));
  expect(screen.queryByText("EKS")).not.toBeVisible();
  fireEvent.click(screen.getByTestId(`experience-${entry.id}`));
  expect(screen.getByText("EKS")).toBeVisible();
});

it("keeps British Airways as exactly one entry", () => {
  const ba = timelineEntries.find((e) => e.id === "british-airways");
  expect(ba).toBeTruthy();
  expect(timelineEntries.filter((e) => e.id.startsWith("british-airways")).length).toBe(1);
});
