"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import type { VoxelData } from "./voxel-types";

function hasWebGL(): boolean {
  if (typeof document === "undefined") return false;
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
  return Boolean(gl);
}

function Voxels({ data, voxelSize }: { data: VoxelData; voxelSize: number }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const matrix = new THREE.Matrix4();
    const color = new THREE.Color();
    for (let i = 0; i < data.count; i++) {
      matrix.setPosition(
        data.positions[i * 3],
        data.positions[i * 3 + 1],
        data.positions[i * 3 + 2],
      );
      mesh.setMatrixAt(i, matrix);
      color.setRGB(data.colors[i * 3], data.colors[i * 3 + 1], data.colors[i * 3 + 2]);
      mesh.setColorAt(i, color);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [data]);

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, data.count]}>
      <boxGeometry args={[voxelSize, voxelSize, voxelSize]} />
      <meshStandardMaterial />
    </instancedMesh>
  );
}

export function VoxelBust({
  data,
  rotationProgress,
  voxelSize = 0.9,
}: {
  data: VoxelData;
  rotationProgress: number;
  voxelSize?: number;
}) {
  // Starts false so the server-rendered markup and the client's first
  // render match exactly (the server can't know if the client's browser
  // supports WebGL); the real check runs once, after mount.
  const [webglSupported, setWebglSupported] = useState(false);

  useEffect(() => {
    setWebglSupported(hasWebGL());
  }, []);

  if (!webglSupported) {
    return (
      <div
        data-testid="voxel-bust-fallback"
        className="flex aspect-square w-full items-center justify-center text-sm text-muted"
      >
        3D preview unavailable
      </div>
    );
  }

  return (
    <div className="aspect-square w-full">
      <Canvas camera={{ position: [0, 0, 18], fov: 45 }}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[5, 5, 5]} intensity={0.8} />
        <group rotation={[0, rotationProgress * Math.PI * 2, 0]}>
          <Voxels data={data} voxelSize={voxelSize} />
        </group>
      </Canvas>
    </div>
  );
}
