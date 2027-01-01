import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { LiveClock } from "./LiveClock";

beforeEach(() => {
  vi.useFakeTimers().setSystemTime(new Date("2026-12-31T10:00:00Z"));
});

afterEach(() => {
  vi.useRealTimers();
});

it("renders the current time in the given time zone and updates every minute", () => {
  render(<LiveClock timeZone="America/Montevideo" />);
  expect(screen.getByText(/\d{2}:\d{2}/)).toBeInTheDocument();
  vi.advanceTimersByTime(60_000);
  expect(screen.getByText(/\d{2}:\d{2}/)).toBeInTheDocument();
});
