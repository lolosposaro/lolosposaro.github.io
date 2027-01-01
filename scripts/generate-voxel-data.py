#!/usr/bin/env python3
"""
Generate a low-poly voxel-art dataset from a reference photo, for the
portfolio's rotating 3D bust (components/bust/VoxelBust.tsx).

Usage: python3 scripts/generate-voxel-data.py <path-to-photo> [out.json]

Not part of the app's runtime or build — run manually, once, against a
confirmed reference photo. The source photo itself is never copied into
the repo; only the generated voxel data (positions + colors, not a
recognizable image) is committed.

This is a deliberately simple, stylized front-relief voxelizer (matches
the chunky voxel-art look of the kevjsx.in reference, not a precise 3D
scan): crop to the subject, downsample to a coarse grid, separate
subject from background by color distance from a sampled background
corner, and map luminance to a small Z protrusion.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

from PIL import Image, ImageOps

GRID_WIDTH = 40
GRID_HEIGHT = 52
BACKGROUND_THRESHOLD = 45  # max color distance from the sampled background to still count as background
MAX_DEPTH = 6.0
TARGET_WIDTH = 16.0  # final voxel-space width, so the camera distance tuned for the placeholder sphere still fits
SCALE = TARGET_WIDTH / GRID_WIDTH


def color_distance(a, b):
    return sum((a[i] - b[i]) ** 2 for i in range(3)) ** 0.5


def generate(photo_path: str, crop_box: tuple[int, int, int, int] | None = None):
    img = ImageOps.exif_transpose(Image.open(photo_path)).convert("RGB")
    if crop_box:
        img = img.crop(crop_box)

    small = img.resize((GRID_WIDTH, GRID_HEIGHT), Image.LANCZOS)
    pixels = small.load()

    background = pixels[GRID_WIDTH - 2, 1]  # top-right corner of the crop

    positions: list[float] = []
    colors: list[float] = []

    for gy in range(GRID_HEIGHT):
        for gx in range(GRID_WIDTH):
            r, g, b = pixels[gx, gy]
            if color_distance((r, g, b), background) < BACKGROUND_THRESHOLD:
                continue
            luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255
            depth = luminance * MAX_DEPTH

            x = (gx - GRID_WIDTH / 2) * SCALE
            y = ((GRID_HEIGHT - gy) - GRID_HEIGHT / 2) * SCALE  # flip: image Y grows down, voxel Y grows up
            positions.extend([x, y, depth * SCALE])
            colors.extend([r / 255, g / 255, b / 255])

    count = len(positions) // 3
    return {"positions": positions, "colors": colors, "count": count}


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python3 scripts/generate-voxel-data.py <path-to-photo> [out.json]")
        sys.exit(1)

    photo_path = sys.argv[1]
    out_path = sys.argv[2] if len(sys.argv) > 2 else "data/bust-voxels.json"

    data = generate(photo_path)
    Path(out_path).parent.mkdir(parents=True, exist_ok=True)
    Path(out_path).write_text(json.dumps(data))
    print(f"wrote {data['count']} voxels to {out_path}")
