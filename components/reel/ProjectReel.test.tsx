import { render, screen, fireEvent } from "@testing-library/react";
import { expect, it } from "vitest";
import { ProjectReel } from "./ProjectReel";
import type { TimelineEntryData } from "@/components/timeline/timeline-types";

function makeEntry(overrides: Partial<TimelineEntryData>): TimelineEntryData {
  return {
    id: "entry",
    category: "proyecto",
    kind: "project",
    title: "Title",
    context: "Context",
    dateStart: "2024-01",
    dateEnd: "2024-01",
    bullets: ["Bullet"],
    tags: [],
    ...overrides,
  };
}

it("shows a project's image and description on hover/tap of its dot, and switches on a second dot", () => {
  const entries = [
    makeEntry({ id: "a", title: "Parrilla", imageSrc: "/img/projects/parrilla.jpg" }),
    makeEntry({ id: "b", title: "Homelab", imageSrc: "/img/projects/homelab-diagram.svg" }),
  ];
  render(<ProjectReel entries={entries} />);
  fireEvent.mouseEnter(screen.getByTestId("reel-dot-a"));
  expect(screen.getByAltText("Parrilla")).toBeInTheDocument();
  fireEvent.mouseEnter(screen.getByTestId("reel-dot-b"));
  expect(screen.getByAltText("Homelab")).toBeInTheDocument();
  expect(screen.queryByAltText("Parrilla")).not.toBeInTheDocument();
});

it("dims dots that don't match the active filter, without hiding them", () => {
  const entries = [
    makeEntry({ id: "a", title: "Parrilla", category: "proyecto", imageSrc: "/img/projects/parrilla.jpg" }),
    makeEntry({ id: "b", title: "Homelab", category: "homelab", imageSrc: "/img/projects/homelab-diagram.svg" }),
  ];
  render(<ProjectReel entries={entries} dimmedId={(entry) => entry.category !== "homelab"} />);
  expect(screen.getByTestId("reel-dot-a")).toHaveClass("opacity-20");
  expect(screen.getByTestId("reel-dot-b")).not.toHaveClass("opacity-20");
});

it("also switches on click (mobile equivalent)", () => {
  const entries = [
    makeEntry({ id: "a", title: "Parrilla", imageSrc: "/img/projects/parrilla.jpg" }),
    makeEntry({ id: "b", title: "Homelab", imageSrc: "/img/projects/homelab-diagram.svg" }),
  ];
  render(<ProjectReel entries={entries} />);
  expect(screen.getByAltText("Parrilla")).toBeInTheDocument();
  fireEvent.click(screen.getByTestId("reel-dot-b"));
  expect(screen.getByAltText("Homelab")).toBeInTheDocument();
  expect(screen.queryByAltText("Parrilla")).not.toBeInTheDocument();
});
