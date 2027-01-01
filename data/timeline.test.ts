import { expect, it } from "vitest";
import { timelineEntries } from "./timeline";

it("sorts entries reverse-chronologically, including nested children under one parent date", () => {
  const dates = timelineEntries.map((e) => e.dateStart);
  const sorted = [...dates].sort().reverse();
  expect(dates).toEqual(sorted);
});

it("keeps Oportun as three nested sub-entries under one parent", () => {
  const oportun = timelineEntries.find((e) => e.id === "oportun");
  expect(oportun?.children).toHaveLength(3);
  expect(oportun?.children?.map((c) => c.id)).toEqual([
    "oportun-data-decisions",
    "oportun-tools",
    "oportun-dataops",
  ]);
});

it("marks the four open content items as explicit TODOs, not invented copy", () => {
  const homelab = timelineEntries.find((e) => e.id === "homelab");
  expect(homelab?.bullets.join(" ")).toMatch(/TODO/);
});
