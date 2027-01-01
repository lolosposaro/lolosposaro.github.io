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

it("defaults to a finished project, not one still marked TODO", () => {
  const entries = [
    makeEntry({ id: "homelab", title: "Homelab", bullets: ["TODO: pending real hardware list"] }),
    makeEntry({ id: "rodada", title: "Rodada" }),
  ];
  render(<ProjectReel entries={entries} />);
  expect(screen.getByText("Rodada")).toBeInTheDocument();
  expect(screen.queryByText("Homelab")).not.toBeInTheDocument();
});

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
  expect(screen.getByTestId("reel-dot-a").firstChild).toHaveClass("opacity-20");
  expect(screen.getByTestId("reel-dot-b").firstChild).not.toHaveClass("opacity-20");
});

it("gives each reel dot a touch target of at least 44px, not just its 12px visible dot", () => {
  const entries = [makeEntry({ id: "a", title: "Parrilla" })];
  render(<ProjectReel entries={entries} />);
  expect(screen.getByTestId("reel-dot-a")).toHaveClass("h-11", "w-11");
});

it("clips and scales the active image to make room for its scroll parallax offset", () => {
  const entries = [makeEntry({ id: "a", title: "Parrilla", imageSrc: "/img/projects/parrilla.jpg" })];
  render(<ProjectReel entries={entries} />);
  const image = screen.getByAltText("Parrilla");
  expect(image).toHaveClass("scale-110");
  expect(image.parentElement).toHaveClass("overflow-hidden");
});

it("dims the active panel too when the active project doesn't match the filter", () => {
  const entries = [makeEntry({ id: "a", title: "Parrilla", category: "proyecto" })];
  render(<ProjectReel entries={entries} dimmedId={(entry) => entry.category !== "homelab"} />);
  expect(screen.getByTestId("reel-panel-a")).toHaveClass("opacity-30");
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
