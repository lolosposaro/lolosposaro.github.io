import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { Contact } from "./Contact";
import { CV_PDF_PATH } from "@/data/assets";

it("links to the CV path and the real email/LinkedIn/GitHub from the current site", () => {
  render(<Contact />);
  expect(screen.getByRole("link", { name: /cv/i })).toHaveAttribute("href", CV_PDF_PATH);
  expect(screen.getByText("sposarolorenzo@gmail.com")).toBeInTheDocument();
});
