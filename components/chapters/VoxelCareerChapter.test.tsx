import { render, screen, fireEvent } from "@testing-library/react";
import { expect, it } from "vitest";
import { VoxelCareerChapter } from "./VoxelCareerChapter";
import type { TimelineEntryData } from "@/components/timeline/timeline-types";

function makeEntry(overrides: Partial<TimelineEntryData>): TimelineEntryData {
  return {
    id: "e",
    category: "globant",
    kind: "career",
    title: "T",
    context: "C",
    dateStart: "2024-01",
    dateEnd: "present",
    bullets: [],
    tags: [],
    ...overrides,
  };
}

it("highlights the first entry's chip before any scroll has happened", () => {
  const entries = [makeEntry({ id: "a" }), makeEntry({ id: "b" })];
  render(<VoxelCareerChapter entries={entries} />);
  expect(screen.getByTestId("chip-a")).toHaveAttribute("aria-current", "true");
  expect(screen.getByTestId("chip-b")).toHaveAttribute("aria-current", "false");
});

it("falls back to a child entry's tags when the parent's own tags are empty", () => {
  const entries = [
    makeEntry({ id: "oportun", tags: [], children: [makeEntry({ id: "oportun-a", tags: ["Istio", "EKS"] })] }),
  ];
  render(<VoxelCareerChapter entries={entries} />);
  fireEvent.click(screen.getByTestId("chip-oportun"));
  expect(screen.getByTestId("career-detail")).toHaveTextContent(/Istio/);
});

it("shows only one entry's detail at a time: clicking a second chip replaces, never stacks", () => {
  const entries = [makeEntry({ id: "a", context: "Context A" }), makeEntry({ id: "b", context: "Context B" })];
  render(<VoxelCareerChapter entries={entries} />);
  fireEvent.click(screen.getByTestId("chip-a"));
  expect(screen.getByTestId("career-detail")).toHaveTextContent("Context A");
  fireEvent.click(screen.getByTestId("chip-b"));
  expect(screen.getAllByTestId("career-detail")).toHaveLength(1);
  expect(screen.getByTestId("career-detail")).toHaveTextContent("Context B");
});

it("closes the detail panel when its own chip is clicked again", () => {
  const entries = [makeEntry({ id: "a" })];
  render(<VoxelCareerChapter entries={entries} />);
  fireEvent.click(screen.getByTestId("chip-a"));
  expect(screen.queryByTestId("career-detail")).toBeInTheDocument();
  fireEvent.click(screen.getByTestId("chip-a"));
  expect(screen.queryByTestId("career-detail")).not.toBeInTheDocument();
});

it("shows the job title and date range on the chip, not just a bare tag list", () => {
  const entries = [
    makeEntry({ id: "a", title: "DevOps Engineer", dateStart: "2023-10", dateEnd: "present" }),
  ];
  render(<VoxelCareerChapter entries={entries} />);
  expect(screen.getByTestId("chip-a")).toHaveTextContent("DevOps Engineer");
  expect(screen.getByTestId("chip-a")).toHaveTextContent("2023-10");
});

it("shows the job title and date range again in the open detail panel", () => {
  const entries = [
    makeEntry({ id: "a", title: "DevOps Engineer", dateStart: "2023-10", dateEnd: "present" }),
  ];
  render(<VoxelCareerChapter entries={entries} />);
  fireEvent.click(screen.getByTestId("chip-a"));
  expect(screen.getByTestId("career-detail")).toHaveTextContent("DevOps Engineer");
  expect(screen.getByTestId("career-detail")).toHaveTextContent("2023-10");
});

it("gives every chip a usable accessible name even without a logo, and marks expanded state", () => {
  const entries = [makeEntry({ id: "a", title: "MIT Cloud & DevOps Certification", tags: ["Cloud", "DevOps"] })];
  render(<VoxelCareerChapter entries={entries} />);
  const chip = screen.getByRole("button", { name: "MIT Cloud & DevOps Certification" });
  expect(chip).toHaveAttribute("aria-expanded", "false");
  fireEvent.click(chip);
  expect(chip).toHaveAttribute("aria-expanded", "true");
});

it("de-duplicates tags inherited from multiple children", () => {
  const entries = [
    makeEntry({
      id: "oportun",
      tags: [],
      children: [
        makeEntry({ id: "oportun-a", tags: ["Istio", "EKS"] }),
        makeEntry({ id: "oportun-b", tags: ["EKS", "Helm"] }),
      ],
    }),
  ];
  render(<VoxelCareerChapter entries={entries} />);
  const occurrences = screen.getByTestId("chip-oportun").textContent?.match(/EKS/g) ?? [];
  expect(occurrences).toHaveLength(1);
});
