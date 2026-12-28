import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createWorldMaterials } from '../textures/worldTextures';

// Ordered world-space waypoints matching every portfolio section!
// Alternating right / left so Pinkie walks beside each section's content card!
export interface WorldWaypoint {
  id: string;
  x: number;
  z: number;
  cardSide: 'left' | 'right'; // Which side the HTML card sits on
  pose: 'wave' | 'think' | 'curious' | 'present';
}

export const WORLD_WAYPOINTS: WorldWaypoint[] = [
  { id: 'home', x: 1.55, z: 0.0, cardSide: 'left', pose: 'wave' },
  { id: 'about', x: -1.65, z: -4.2, cardSide: 'right', pose: 'think' },
  { id: 'skills', x: 1.70, z: -8.4, cardSide: 'left', pose: 'curious' },
  { id: 'experience', x: -1.65, z: -12.6, cardSide: 'right', pose: 'present' },
  { id: 'projects', x: 1.70, z: -16.8, cardSide: 'left', pose: 'present' },
  { id: 'services', x: -1.65, z: -21.0, cardSide: 'right', pose: 'curious' },
  { id: 'contact', x: 1.55, z: -25.2, cardSide: 'left', pose: 'wave' }
];

// Interpolate smooth winding Minecraft cobblestone path X for any Z
export function getPathX(z: number): number {
  if (z >= WORLD_WAYPOINTS[0].z) return WORLD_WAYPOINTS[0].x;
  const last = WORLD_WAYPOINTS[WORLD_WAYPOINTS.length - 1];
  if (z <= last.z) return last.x;

  for (let i = 0; i < WORLD_WAYPOINTS.length - 1; i += 1) {
    const a = WORLD_WAYPOINTS[i];
    const b = WORLD_WAYPOINTS[i + 1];
    if (z <= a.z && z >= b.z) {
      const t = (a.z - z) / (a.z - b.z);
      const smooth = t * t * (3 - 2 * t);
      return a.x + (b.x - a.x) * smooth;
    }
  }
  return 0;
}

interface MinecraftWorldProps {
  lowMotion: boolean;
}

/**
 * Full-scale curated Minecraft cherry-blossom valley extending along Z = +3 .. -32.
 * Uses InstancedMesh for grass terrain, hills, cherry canopies, and path blocks
 * so draw calls stay ultra-low while delivering rich authentic voxel depth.
 */
export default function MinecraftWorld({ lowMotion }: MinecraftWorldProps) {
  const mats = useMemo(() => createWorldMaterials(), []);
  const cloudsRef = useRef<THREE.Group>(null);
  const grassRef = useRef<THREE.InstancedMesh>(null);
  const dirtHillRef = useRef<THREE.InstancedMesh>(null);
  const cobbleRef = useRef<THREE.InstancedMesh>(null);
  const leavesRef = useRef<THREE.InstancedMesh>(null);
  const trunkRef = useRef<THREE.InstancedMesh>(null);
  const flowersRef = useRef<THREE.InstancedMesh>(null);
  const creamFlowersRef = useRef<THREE.InstancedMesh>(null);

  const unitGeo = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const smallGeo = useMemo(() => new THREE.BoxGeometry(0.28, 0.34, 0.28), []);

  // Build compact instanced block maps for the entire cherry-blossom valley
  const worldData = useMemo(() => {
    const grassBlocks: [number, number, number][] = [];
    const dirtHills: [number, number, number][] = [];
    const pathBlocks: [number, number, number][] = [];
    const trunkBlocks: [number, number, number][] = [];
    const leafBlocks: [number, number, number][] = [];
    const flowerBlocks: [number, number, number][] = [];
    const creamFlowerBlocks: [number, number, number][] = [];

    // Ground plane (z = +3 down to -30, x = -7 .. +7) with gentle rolling outer hills
    for (let z = 3; z >= -30; z -= 1) {
      const px = getPathX(z);
      for (let x = -7; x <= 7; x += 1) {
        const distFromPath = Math.abs(x - px);
        // Shallow pastel water stream crossing near Experience biome (z = -11 .. -12)
        const isStream = (z === -11 || z === -12) && Math.abs(x - px) > 1.2;
        if (isStream) {
          dirtHills.push([x, -1.25, z]);
          continue;
        }

        // Cobblestone winding path connecting every section!
        if (distFromPath < 1.15 && z <= 1 && z >= -26) {
          pathBlocks.push([x, -0.5, z]);
          continue;
        }

        // Base valley grass (surface flush at y = 0!)
        grassBlocks.push([x, -0.5, z]);

        // Terraced scenic hills along left/right edges so world feels vast & cozy
        if (Math.abs(x) >= 5) {
          const hillH = Math.abs(x) >= 6 ? (Math.sin(z * 0.45) > -0.1 ? 2 : 1) : Math.cos(z * 0.55) > 0.25 ? 1 : 0;
          for (let h = 1; h <= hillH; h += 1) {
            if (h === hillH) {
              grassBlocks.push([x, h - 0.5, z]);
            } else {
              dirtHills.push([x, h - 0.5, z]);
            }
          }
        }

        // Occasional pastel pixel flowers beside the path
        if (distFromPath >= 1.5 && distFromPath <= 3.6 && Math.abs(x) < 5) {
          const mod = Math.abs((x * 13 + z * 7) % 11);
          if (mod === 0) {
            flowerBlocks.push([x + ((z % 2) * 0.22 - 0.1), 0.14, z + 0.15]);
          } else if (mod === 4) {
            creamFlowerBlocks.push([x - ((z % 2) * 0.18 - 0.08), 0.13, z - 0.16]);
          }
        }
      }
    }

    // Lush voxel cherry-blossom trees framing every biome along both sides!
    const treeCoords: [number, number, number][] = [
      [3.9, 0, -1.5],
      [-4.1, 0, -2.5],
      [4.2, 0, -6.5],
      [-3.9, 0, -9.2],
      [4.1, 0, -13.5],
      [-4.2, 0, -16.2],
      [3.9, 0, -20.0],
      [-4.0, 0, -23.4],
      [4.1, 0, -27.2],
      [-3.5, 0, -28.0]
    ];

    for (const [tx, ty, tz] of treeCoords) {
      const trunkH = 3 + (Math.abs(Math.round(tz)) % 2);
      for (let h = 0; h < trunkH; h += 1) {
        trunkBlocks.push([tx, ty + 0.5 + h, tz]);
      }
      // Classic puffy Minecraft cherry canopy
      for (let ly = 0; ly <= 2; ly += 1) {
        const span = ly === 2 ? 1 : 2;
        for (let lx = -span; lx <= span; lx += 1) {
          for (let lz = -span; lz <= span; lz += 1) {
            if (Math.abs(lx) === 2 && Math.abs(lz) === 2) continue;
            leafBlocks.push([tx + lx, ty + trunkH + ly - 0.3, tz + lz]);
          }
        }
      }
    }

    return { grassBlocks, dirtHills, pathBlocks, trunkBlocks, leafBlocks, flowerBlocks, creamFlowerBlocks };
  }, []);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    const fill = (mesh: THREE.InstancedMesh | null, list: [number, number, number][], sx = 1, sy = 1, sz = 1) => {
      if (!mesh) return;
      list.forEach(([x, y, z], i) => {
        dummy.position.set(x, y, z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(sx, sy, sz);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    };

    fill(grassRef.current, worldData.grassBlocks);
    fill(dirtHillRef.current, worldData.dirtHills);
    fill(cobbleRef.current, worldData.pathBlocks);
    fill(trunkRef.current, worldData.trunkBlocks, 0.72, 1, 0.72);
    fill(leavesRef.current, worldData.leafBlocks, 1.02, 0.96, 1.02);
    fill(flowersRef.current, worldData.flowerBlocks);
    fill(creamFlowersRef.current, worldData.creamFlowerBlocks);
  }, [worldData]);

  useEffect(() => {
    return () => {
      mats.dispose();
      unitGeo.dispose();
      smallGeo.dispose();
    };
  }, [mats, unitGeo, smallGeo]);

  useFrame((state) => {
    if (lowMotion || !cloudsRef.current) return;
    cloudsRef.current.position.x = Math.sin(state.clock.elapsedTime * 0.08) * 1.4;
  });

  // Cozy voxel lantern posts lining the cobblestone path at each biome stop
  const lanternPosts: [number, number][] = [
    [2.85, -1.0],
    [-2.85, -4.8],
    [2.9, -9.0],
    [-2.85, -13.2],
    [2.9, -17.4],
    [-2.85, -21.6],
    [2.8, -25.8]
  ];

  return (
    <group>
      {/* Main Valley Terrain (Instanced!) */}
      <instancedMesh
        ref={grassRef}
        args={[unitGeo, mats.grassMats, worldData.grassBlocks.length]}
        receiveShadow
      />
      <instancedMesh
        ref={dirtHillRef}
        args={[unitGeo, mats.dirtMat, worldData.dirtHills.length]}
        receiveShadow
      />
      <instancedMesh
        ref={cobbleRef}
        args={[unitGeo, mats.cobbleMat, worldData.pathBlocks.length]}
        receiveShadow
      />
      <instancedMesh
        ref={trunkRef}
        args={[unitGeo, mats.barkMat, worldData.trunkBlocks.length]}
        castShadow
      />
      <instancedMesh
        ref={leavesRef}
        args={[unitGeo, mats.cherryMat, worldData.leafBlocks.length]}
        castShadow
      />
      <instancedMesh
        ref={flowersRef}
        args={[smallGeo, mats.flowerPinkMat, worldData.flowerBlocks.length]}
      />
      <instancedMesh
        ref={creamFlowersRef}
        args={[smallGeo, mats.flowerCreamMat, worldData.creamFlowerBlocks.length]}
      />

      {/* Cozy distant Minecraft wood cottage silhouette beyond Contact */}
      <group position={[-0.8, 0, -29.2]}>
        <mesh position={[0, 1.05, 0]} scale={[3.4, 2.1, 2.6]} geometry={unitGeo} material={mats.plankMat} />
        <mesh position={[0, 2.4, 0]} scale={[3.8, 0.65, 3.0]} geometry={unitGeo} material={mats.barkMat} />
        <mesh position={[0, 2.95, 0]} scale={[2.6, 0.55, 2.2]} geometry={unitGeo} material={mats.barkMat} />
        <mesh position={[-0.85, 1.15, 1.32]} scale={[0.7, 0.7, 0.08]} geometry={unitGeo} material={mats.lanternMat} />
        <mesh position={[0.85, 1.15, 1.32]} scale={[0.7, 0.7, 0.08]} geometry={unitGeo} material={mats.lanternMat} />
        <mesh position={[0, 0.65, 1.32]} scale={[0.68, 1.3, 0.08]} geometry={unitGeo} material={mats.barkMat} />
      </group>

      {/* Pastel Water Stream crossing near Experience Quest Log */}
      <mesh position={[0, -0.35, -11.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[16, 2.2]} />
        <primitive object={mats.waterMat} attach="material" />
      </mesh>
      {/* Oak plank bridge across the stream right on the walking path */}
      {[-11, -12].map((bz) => (
        <mesh
          key={`bridge-${bz}`}
          position={[getPathX(bz), -0.45, bz]}
          scale={[2.6, 0.9, 1]}
          geometry={unitGeo}
          material={mats.plankMat}
          receiveShadow
        />
      ))}

      {/* Biome props: Chest & Crafting Table right beside Pinkie at Skills (#skills, z ≈ -8.4) */}
      <mesh position={[2.32, 0.36, -7.8]} scale={[0.72, 0.72, 0.72]} geometry={unitGeo} material={mats.chestMats} castShadow />
      <mesh position={[2.82, 0.36, -8.55]} scale={[0.72, 0.72, 0.72]} geometry={unitGeo} material={mats.craftMats} castShadow />

      {/* Warm pixel lanterns lighting every biome waypoint */}
      {lanternPosts.map(([lx, lz], i) => (
        <group key={`lan-${i}`} position={[lx, 0, lz]}>
          <mesh position={[0, 0.8, 0]} scale={[0.18, 1.6, 0.18]} geometry={unitGeo} material={mats.barkMat} />
          <mesh position={[0, 1.72, 0]} scale={[0.38, 0.38, 0.38]} geometry={unitGeo} material={mats.lanternMat} />
        </group>
      ))}

      {/* Square glowing Minecraft sunset sun visible through the cherry grove gap */}
      <mesh position={[0.2, 4.9, -36]}>
        <boxGeometry args={[4.8, 4.8, 0.4]} />
        <primitive object={mats.sunMat} attach="material" />
      </mesh>

      {/* Blocky drifting Minecraft clouds peeking above the horizon */}
      <group ref={cloudsRef}>
        {[
          [-5.2, 5.5, -18, 4.6, 0.72, 2.2],
          [4.8, 5.8, -22, 5.0, 0.68, 2.2],
          [-2.8, 5.3, -28, 5.2, 0.72, 2.0],
          [2.4, 5.6, -13, 3.8, 0.62, 1.8],
          [0, 6.2, -32, 6.4, 0.76, 2.4]
        ].map(([cx, cy, cz, w, h, d], i) => (
          <mesh key={`cl-${i}`} position={[cx, cy, cz]} material={mats.cloudMat}>
            <boxGeometry args={[w, h, d]} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
