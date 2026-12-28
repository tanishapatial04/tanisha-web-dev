import React, { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createWorldMaterials, type WorldTheme } from '../textures/worldTextures';
import CuteSnowman from './CuteSnowman';
import VoxelGift from './VoxelGift';
import NewYearFireworks from '../Particles/NewYearFireworks';

export interface WorldWaypoint {
  id: string;
  x: number;
  z: number;
  cardSide: 'left' | 'right';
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
  theme: WorldTheme;
}

function FairyLightGarland({
  z,
  x1,
  x2,
  yTop,
  unitGeo,
  wireMat,
  goldMat,
  pinkMat,
  iceMat,
  barkMat
}: {
  z: number;
  x1: number;
  x2: number;
  yTop: number;
  unitGeo: THREE.BoxGeometry;
  wireMat: THREE.MeshStandardMaterial;
  goldMat: THREE.MeshStandardMaterial;
  pinkMat: THREE.MeshStandardMaterial;
  iceMat: THREE.MeshStandardMaterial;
  barkMat: THREE.MeshStandardMaterial;
}) {
  const bulbs = 7;
  const palette = [goldMat, pinkMat, iceMat];

  return (
    <group position={[0, 0, z]}>
      <mesh position={[x1, yTop / 2, 0]} scale={[0.16, yTop, 0.16]} geometry={unitGeo} material={barkMat} />
      <mesh position={[x2, yTop / 2, 0]} scale={[0.16, yTop, 0.16]} geometry={unitGeo} material={barkMat} />
      {Array.from({ length: bulbs }).map((_, i) => {
        const u = (i + 0.5) / bulbs;
        const bx = x1 + (x2 - x1) * u;
        const sag = Math.sin(u * Math.PI) * 0.42;
        const by = yTop - 0.08 - sag;
        return (
          <group key={i} position={[bx, by, 0]}>
            <mesh position={[0, 0.06, 0]} scale={[0.76, 0.04, 0.04]} geometry={unitGeo} material={wireMat} />
            <mesh scale={[0.16, 0.18, 0.16]} geometry={unitGeo} material={palette[i % palette.length]} />
          </group>
        );
      })}
    </group>
  );
}

/**
 * Persistent dual-theme Minecraft valley.
 * Caches BOTH 'cherry' and 'newyear' material sets once and swaps references
 * in place without unmounting InstancedMeshes -> instant zero-flicker toggling!
 */
export default function MinecraftWorld({ lowMotion, theme }: MinecraftWorldProps) {
  const isSnow = theme === 'newyear';

  // Cache both themes once for instant <1ms theme swaps with zero blank/pink frames
  const bothMats = useMemo(
    () => ({
      cherry: createWorldMaterials('cherry'),
      newyear: createWorldMaterials('newyear')
    }),
    []
  );
  const mats = bothMats[theme];

  const cloudsRef = useRef<THREE.Group>(null);
  const grassRef = useRef<THREE.InstancedMesh>(null);
  const dirtHillRef = useRef<THREE.InstancedMesh>(null);
  const cobbleRef = useRef<THREE.InstancedMesh>(null);
  const leavesRef = useRef<THREE.InstancedMesh>(null);
  const trunkRef = useRef<THREE.InstancedMesh>(null);
  const flowersRef = useRef<THREE.InstancedMesh>(null);
  const creamFlowersRef = useRef<THREE.InstancedMesh>(null);
  const stemsRef = useRef<THREE.InstancedMesh>(null);
  const streamRef = useRef<THREE.Mesh>(null);
  const sunRef = useRef<THREE.Mesh>(null);

  const unitGeo = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const petalCapGeo = useMemo(() => new THREE.BoxGeometry(0.18, 0.085, 0.18), []);
  const stemGeo = useMemo(() => new THREE.BoxGeometry(0.055, 0.2, 0.055), []);
  const stemMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#6E945B', roughness: 0.9 }), []);

  const worldData = useMemo(() => {
    const grassBlocks: [number, number, number][] = [];
    const dirtHills: [number, number, number][] = [];
    const pathBlocks: [number, number, number][] = [];
    const trunkBlocks: [number, number, number][] = [];
    const leafBlocks: [number, number, number][] = [];
    const flowerBlocks: [number, number, number][] = [];
    const creamFlowerBlocks: [number, number, number][] = [];

    for (let z = 3; z >= -30; z -= 1) {
      const px = getPathX(z);
      for (let x = -7; x <= 7; x += 1) {
        const distFromPath = Math.abs(x - px);
        // Entire z = -11 .. -12 band is stream bed so zero grass/cobble shares y=0 with the oak bridge!
        if (z === -11 || z === -12) {
          dirtHills.push([x, -1.25, z]);
          continue;
        }

        if (distFromPath < 1.15 && z <= 1 && z >= -26) {
          pathBlocks.push([x, -0.5, z]);
          continue;
        }

        grassBlocks.push([x, -0.5, z]);

        if (Math.abs(x) >= 5) {
          const hillH =
            Math.abs(x) >= 6
              ? Math.sin(z * 0.45) > -0.1
                ? 2
                : 1
              : Math.cos(z * 0.55) > 0.25
                ? 1
                : 0;
          for (let h = 1; h <= hillH; h += 1) {
            if (h === hillH) {
              grassBlocks.push([x, h - 0.5, z]);
            } else {
              dirtHills.push([x, h - 0.5, z]);
            }
          }
        }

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

  // Upload all instance matrices ONCE on mount (never wiped on theme change!)
  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    const fill = (
      mesh: THREE.InstancedMesh | null,
      list: [number, number, number][],
      sx = 1,
      sy = 1,
      sz = 1
    ) => {
      if (!mesh) return;
      list.forEach(([x, y, z], i) => {
        dummy.position.set(x, y, z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(sx, sy, sz);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
      mesh.computeBoundingSphere();
    };

    fill(grassRef.current, worldData.grassBlocks);
    fill(dirtHillRef.current, worldData.dirtHills);
    fill(cobbleRef.current, worldData.pathBlocks);
    fill(trunkRef.current, worldData.trunkBlocks, 0.72, 1, 0.72);
    fill(leavesRef.current, worldData.leafBlocks, 1.0, 1.0, 1.0);
    // Dainty blossom heads sitting cleanly atop sage-green stems (Cherry mode only!)
    const allFlowers = [...worldData.flowerBlocks, ...worldData.creamFlowerBlocks];
    fill(
      flowersRef.current,
      worldData.flowerBlocks.map(([x, , z]) => [x, 0.22, z])
    );
    fill(
      creamFlowersRef.current,
      worldData.creamFlowerBlocks.map(([x, , z]) => [x, 0.22, z])
    );
    fill(
      stemsRef.current,
      allFlowers.map(([x, , z]) => [x, 0.1, z])
    );
  }, [worldData]);

  // Swap cached material pointers cleanly in place (zero disposal, zero flicker!)
  useLayoutEffect(() => {
    if (grassRef.current) grassRef.current.material = mats.grassMats;
    if (dirtHillRef.current) dirtHillRef.current.material = mats.dirtMat;
    if (cobbleRef.current) cobbleRef.current.material = mats.cobbleMat;
    if (trunkRef.current) trunkRef.current.material = mats.barkMat;
    if (leavesRef.current) leavesRef.current.material = mats.cherryMat;
    if (flowersRef.current) flowersRef.current.material = mats.flowerPinkMat;
    if (creamFlowersRef.current) creamFlowersRef.current.material = mats.flowerCreamMat;
    if (streamRef.current) streamRef.current.material = mats.waterMat;
    if (sunRef.current) sunRef.current.material = mats.sunMat;
  }, [mats]);

  // Dispose BOTH cached material sets and geometries only on final unmount
  useEffect(() => {
    return () => {
      bothMats.cherry.dispose();
      bothMats.newyear.dispose();
      unitGeo.dispose();
      petalCapGeo.dispose();
      stemGeo.dispose();
      stemMat.dispose();
    };
  }, [bothMats, unitGeo, petalCapGeo, stemGeo, stemMat]);

  useFrame((state) => {
    if (lowMotion || !cloudsRef.current) return;
    cloudsRef.current.position.x = Math.sin(state.clock.elapsedTime * 0.08) * 1.4;
  });

  const lanternPosts: [number, number][] = [
    [isSnow ? 3.4 : 2.85, -1.0],
    [-2.85, -4.8],
    [2.9, -9.0],
    [-2.85, -13.2],
    [2.9, -17.4],
    [-2.85, -21.6],
    [2.8, -25.8]
  ];

  const garlands = [-1.7, -5.6, -9.6, -14.1, -18.2, -22.2, -25.4];
  const nyMats = bothMats.newyear;

  return (
    <group>
      {/* Persistent Valley Terrain (no castShadow on hundreds of trees/leaves -> massive FPS boost!) */}
      <instancedMesh
        ref={grassRef}
        args={[unitGeo, bothMats.newyear.grassMats, worldData.grassBlocks.length]}
        receiveShadow
        frustumCulled={false}
      />
      <instancedMesh
        ref={dirtHillRef}
        args={[unitGeo, bothMats.newyear.dirtMat, worldData.dirtHills.length]}
        receiveShadow
        frustumCulled={false}
      />
      <instancedMesh
        ref={cobbleRef}
        args={[unitGeo, bothMats.newyear.cobbleMat, worldData.pathBlocks.length]}
        receiveShadow
        frustumCulled={false}
      />
      <instancedMesh
        ref={trunkRef}
        args={[unitGeo, bothMats.newyear.barkMat, worldData.trunkBlocks.length]}
        frustumCulled={false}
      />
      <instancedMesh
        ref={leavesRef}
        args={[unitGeo, bothMats.newyear.cherryMat, worldData.leafBlocks.length]}
        frustumCulled={false}
      />
      {/* Cute tiny wildflowers shown only in Cherry Blossom day mode (never plain boxes on snow!) */}
      <group visible={!isSnow}>
        <instancedMesh
          ref={flowersRef}
          args={[petalCapGeo, bothMats.cherry.flowerPinkMat, worldData.flowerBlocks.length]}
          frustumCulled={false}
        />
        <instancedMesh
          ref={creamFlowersRef}
          args={[petalCapGeo, bothMats.cherry.flowerCreamMat, worldData.creamFlowerBlocks.length]}
          frustumCulled={false}
        />
        <instancedMesh
          ref={stemsRef}
          args={[stemGeo, stemMat, worldData.flowerBlocks.length + worldData.creamFlowerBlocks.length]}
          frustumCulled={false}
        />
      </group>

      {/* Pastel / Icy Water Stream */}
      <mesh ref={streamRef} position={[0, -0.35, -11.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[16, 2.2]} />
      </mesh>
      {/* Oak plank bridge cleanly spans the stream with zero coplanar path/grass overlap */}
      {[-11, -12].map((bz) => (
        <mesh
          key={`bridge-${bz}`}
          position={[getPathX(bz), -0.42, bz]}
          scale={[2.6, 0.86, 1.0]}
          geometry={unitGeo}
          material={mats.plankMat}
          receiveShadow
        />
      ))}

      {/* Hero props casting clean focal shadows */}
      <mesh position={[2.32, 0.36, -7.8]} scale={[0.72, 0.72, 0.72]} geometry={unitGeo} material={mats.chestMats} castShadow />
      <mesh position={[2.82, 0.36, -8.55]} scale={[0.72, 0.72, 0.72]} geometry={unitGeo} material={mats.craftMats} castShadow />

      {/* Kept mounted and toggled via `visible` for instant zero-stall theme switch */}
      <group visible={isSnow}>
        <CuteSnowman position={[2.68, 0, -0.35]} rotationY={-0.42} lowMotion={lowMotion} />
        <CuteSnowman position={[-2.62, 0, -14.4]} rotationY={0.45} scale={0.72} lowMotion={lowMotion} />

        {/* Real wrapped New Year gift boxes with overhang lids, cross ribbons & 3D bows! */}
        <VoxelGift
          position={[2.28, 0, 0.42]}
          size={[0.42, 0.36, 0.42]}
          rotationY={0.22}
          boxColor="#F3B8CA"
          lidColor="#F8CDD9"
          ribbonColor="#FFE09E"
        />
        <VoxelGift
          position={[2.82, 0, 0.3]}
          size={[0.36, 0.28, 0.36]}
          rotationY={-0.2}
          boxColor="#FAF2EF"
          lidColor="#FFFFFF"
          ribbonColor="#DF91AB"
        />
        <VoxelGift
          position={[2.56, 0, 0.7]}
          size={[0.26, 0.22, 0.26]}
          rotationY={0.4}
          boxColor="#76545F"
          lidColor="#8F6774"
          ribbonColor="#FFE09E"
        />
        {/* Extra pair of wrapped gifts beside baby snowman behind the bridge */}
        <VoxelGift
          position={[-2.18, 0, -14.15]}
          size={[0.34, 0.28, 0.34]}
          rotationY={0.25}
          boxColor="#FAF2EF"
          lidColor="#FFFFFF"
          ribbonColor="#DF91AB"
        />
        <VoxelGift
          position={[-2.48, 0, -13.9]}
          size={[0.26, 0.22, 0.26]}
          rotationY={-0.3}
          boxColor="#F3B8CA"
          lidColor="#F8CDD9"
          ribbonColor="#FFE09E"
        />

        {garlands.map((gz, i) => (
          <FairyLightGarland
            key={`garland-${i}`}
            z={gz}
            x1={-2.8}
            x2={2.8}
            yTop={3.25}
            unitGeo={unitGeo}
            wireMat={nyMats.wireMat}
            goldMat={nyMats.fairyGoldMat}
            pinkMat={nyMats.fairyPinkMat}
            iceMat={nyMats.fairyIceMat}
            barkMat={nyMats.barkMat}
          />
        ))}

        <NewYearFireworks lowMotion={lowMotion} />
      </group>

      {/* Cozy distant Minecraft wood cottage */}
      <group position={[-0.8, 0, -29.2]}>
        <mesh position={[0, 1.05, 0]} scale={[3.4, 2.1, 2.6]} geometry={unitGeo} material={mats.plankMat} />
        <mesh position={[0, 2.4, 0]} scale={[3.8, 0.65, 3.0]} geometry={unitGeo} material={mats.barkMat} />
        <mesh position={[0, 2.95, 0]} scale={[2.6, 0.55, 2.2]} geometry={unitGeo} material={mats.barkMat} />
        <mesh position={[-0.85, 1.15, 1.32]} scale={[0.7, 0.7, 0.08]} geometry={unitGeo} material={mats.lanternMat} />
        <mesh position={[0.85, 1.15, 1.32]} scale={[0.7, 0.7, 0.08]} geometry={unitGeo} material={mats.lanternMat} />
        <mesh position={[0, 0.65, 1.32]} scale={[0.68, 1.3, 0.08]} geometry={unitGeo} material={mats.barkMat} />
        <group visible={isSnow}>
          <mesh position={[0, 2.78, 0]} scale={[3.9, 0.16, 3.1]} geometry={unitGeo} material={nyMats.snowMat} />
          <mesh position={[0, 3.28, 0]} scale={[2.7, 0.16, 2.3]} geometry={unitGeo} material={nyMats.snowMat} />
          {[-1.4, -0.7, 0, 0.7, 1.4].map((lx, idx) => (
            <mesh
              key={`cbulb-${idx}`}
              position={[lx, 2.02, 1.42]}
              scale={[0.16, 0.16, 0.16]}
              geometry={unitGeo}
              material={idx % 2 === 0 ? nyMats.fairyGoldMat : nyMats.fairyPinkMat}
            />
          ))}
        </group>
      </group>

      {/* Warm pixel lanterns lighting every biome waypoint */}
      {lanternPosts.map(([lx, lz], i) => (
        <group key={`lan-${i}`} position={[lx, 0, lz]}>
          <mesh position={[0, 0.8, 0]} scale={[0.18, 1.6, 0.18]} geometry={unitGeo} material={mats.barkMat} />
          <mesh position={[0, 1.72, 0]} scale={[0.38, 0.38, 0.38]} geometry={unitGeo} material={mats.lanternMat} />
        </group>
      ))}

      {/* Square glowing Minecraft sunset sun / winter moon */}
      <mesh ref={sunRef} position={[isSnow ? 2.4 : 0.2, isSnow ? 6.2 : 4.9, -36]}>
        <boxGeometry args={[isSnow ? 3.8 : 4.8, isSnow ? 3.8 : 4.8, 0.4]} />
      </mesh>

      {/* Blocky drifting Minecraft clouds */}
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
