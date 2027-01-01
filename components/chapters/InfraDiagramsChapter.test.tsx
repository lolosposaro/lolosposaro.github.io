import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { InfraDiagramsChapter } from "./InfraDiagramsChapter";

it("renders as a static placeholder, not an interactive carousel", () => {
  render(<InfraDiagramsChapter />);
  expect(screen.getByTestId("infra-diagrams-placeholder")).toBeInTheDocument();
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
});
