import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { VoxelBust } from "./VoxelBust";
import { makePlaceholderVoxelData } from "./voxel-data";

it("falls back to a static placeholder when WebGL is unavailable (true in jsdom, also true in degraded real browsers)", () => {
  const data = makePlaceholderVoxelData(8);
  render(<VoxelBust data={data} rotationProgress={0.5} />);
  expect(screen.getByTestId("voxel-bust-fallback")).toBeInTheDocument();
});
