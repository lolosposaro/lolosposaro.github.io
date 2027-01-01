import bustVoxelsJson from "@/data/bust-voxels.json";
import type { VoxelData } from "./voxel-types";

/**
 * Loads the voxel bust data generated offline by
 * scripts/generate-voxel-data.py from a confirmed reference photo. The
 * source photo itself is never committed — only this derived data.
 */
export function loadBustVoxelData(): VoxelData {
  return {
    positions: new Float32Array(bustVoxelsJson.positions),
    colors: new Float32Array(bustVoxelsJson.colors),
    count: bustVoxelsJson.count,
  };
}

/**
 * Procedural placeholder: a sphere carved out of a `size`^3 cube, so
 * Task 1 has something to render before real photo-derived voxel data
 * exists (Task 2).
 */
export function makePlaceholderVoxelData(size: number): VoxelData {
  const positions: number[] = [];
  const colors: number[] = [];
  const center = (size - 1) / 2;
  const radius = size / 2;

  for (let x = 0; x < size; x++) {
    for (let y = 0; y < size; y++) {
      for (let z = 0; z < size; z++) {
        const dx = x - center;
        const dy = y - center;
        const dz = z - center;
        if (Math.sqrt(dx * dx + dy * dy + dz * dz) <= radius) {
          positions.push(dx, dy, dz);
          colors.push(0.8, 0.6, 0.4);
        }
      }
    }
  }

  return {
    positions: new Float32Array(positions),
    colors: new Float32Array(colors),
    count: positions.length / 3,
  };
}
