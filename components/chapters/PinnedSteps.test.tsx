import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { PinnedSteps } from "./PinnedSteps";

it("renders the first step's children before any scroll has happened", () => {
  const trackRef = { current: null };
  render(
    <PinnedSteps trackRef={trackRef} stepCount={3}>
      {(step) => <div data-testid="step">{step}</div>}
    </PinnedSteps>,
  );
  expect(screen.getByTestId("step")).toHaveTextContent("0");
});

it("sizes the scroll track to stepCount × heightPerStepVh", () => {
  const trackRef = { current: null };
  const { container } = render(
    <PinnedSteps trackRef={trackRef} stepCount={4} heightPerStepVh={120}>
      {() => null}
    </PinnedSteps>,
  );
  expect(container.firstChild).toHaveStyle({ height: "480vh" });
});

it("never throws and stays on step 0 with a single step", () => {
  const trackRef = { current: null };
  expect(() =>
    render(
      <PinnedSteps trackRef={trackRef} stepCount={1}>
        {(step) => <div data-testid="step">{step}</div>}
      </PinnedSteps>,
    ),
  ).not.toThrow();
  expect(screen.getByTestId("step")).toHaveTextContent("0");
});
