import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { TimelineEntry } from "./TimelineEntry";
import type { TimelineEntryData } from "./timeline-types";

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
    ...overrides,
  };
}

it("renders a company logo when logoSrc is provided", () => {
  render(<TimelineEntry entry={makeEntry({ logoSrc: "/img/logos/example.png" })} dimmed={false} />);
  expect(screen.getByAltText(/title logo/i)).toHaveAttribute("src", "/img/logos/example.png");
});

it("renders no logo when logoSrc is absent", () => {
  render(<TimelineEntry entry={makeEntry({})} dimmed={false} />);
  expect(screen.queryByAltText(/logo/i)).not.toBeInTheDocument();
});

it("renders a project image when imageSrc is provided", () => {
  render(<TimelineEntry entry={makeEntry({ imageSrc: "/img/projects/example.jpg" })} dimmed={false} />);
  expect(screen.getByAltText(/title/i)).toHaveAttribute("src", "/img/projects/example.jpg");
});
