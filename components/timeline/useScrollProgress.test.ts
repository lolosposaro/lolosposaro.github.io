import { act, renderHook } from "@testing-library/react";
import { expect, it } from "vitest";
import { useScrollProgress } from "./useScrollProgress";
import { fireMockIntersection } from "../../vitest.setup";

it("returns 0 before any intersection and updates after the observer fires", () => {
  const ref = { current: document.createElement("div") };
  const { result } = renderHook(() => useScrollProgress(ref));
  expect(result.current).toBe(0);
  act(() => fireMockIntersection(0.5));
  expect(result.current).toBe(0.5);
});
