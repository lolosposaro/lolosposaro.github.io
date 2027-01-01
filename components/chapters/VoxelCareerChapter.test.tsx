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
