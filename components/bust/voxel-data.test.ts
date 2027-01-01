import { expect, it } from "vitest";
import { loadBustVoxelData } from "./voxel-data";

it("loads committed bust voxel data with matching array lengths", () => {
  const data = loadBustVoxelData();
  expect(data.count).toBeGreaterThan(0);
  expect(data.positions.length).toBe(data.count * 3);
  expect(data.colors.length).toBe(data.count * 3);
});
