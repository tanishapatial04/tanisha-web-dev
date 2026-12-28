import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';

interface VoxelGiftProps {
  position: [number, number, number];
  size?: [number, number, number];
  rotationY?: number;
  boxColor: string;
  ribbonColor: string;
  lidColor?: string;
}

/**
 * Cute Minecraft-inspired wrapped New Year gift box with overhang lid,
 * wrap-around cross ribbons, and a raised 3D bow on top (champagne gold / pink palette).
 */
export default function VoxelGift({
  position,
  size = [0.42, 0.36, 0.42],
  rotationY = 0,
  boxColor,
  ribbonColor,
  lidColor
}: VoxelGiftProps) {
  const [w, h, d] = size;

  const mats = useMemo(
    () => ({
      box: new THREE.MeshStandardMaterial({ color: boxColor, roughness: 0.78 }),
      lid: new THREE.MeshStandardMaterial({ color: lidColor ?? boxColor, roughness: 0.74 }),
      ribbon: new THREE.MeshStandardMaterial({
        color: ribbonColor,
        emissive: ribbonColor,
        emissiveIntensity: 0.16,
        roughness: 0.45
      })
    }),
    [boxColor, lidColor, ribbonColor]
  );

  useEffect(() => {
    return () => {
      mats.box.dispose();
      mats.lid.dispose();
      mats.ribbon.dispose();
    };
  }, [mats]);

  const lidH = h * 0.24;
  const bodyH = h - lidH;
  const ribW = Math.max(0.055, w * 0.2);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Base box (bottom flush at y = 0) */}
      <mesh position={[0, bodyH / 2, 0]} castShadow receiveShadow material={mats.box}>
        <boxGeometry args={[w, bodyH, d]} />
      </mesh>
      {/* Slight overhang lid */}
      <mesh position={[0, bodyH + lidH / 2, 0]} castShadow receiveShadow material={mats.lid}>
        <boxGeometry args={[w + 0.045, lidH, d + 0.045]} />
      </mesh>

      {/* Cross ribbons wrapping body + lid cleanly outside faces (zero Z-fighting!) */}
      <mesh position={[0, h / 2, 0]} material={mats.ribbon}>
        <boxGeometry args={[ribW, h + 0.015, d + 0.06]} />
      </mesh>
      <mesh position={[0, h / 2, 0]} material={mats.ribbon}>
        <boxGeometry args={[w + 0.06, h + 0.015, ribW]} />
      </mesh>

      {/* Raised 3D bow loops + knot sitting cleanly on top of lid */}
      <group position={[0, h + 0.045, 0]}>
        <mesh material={mats.ribbon}>
          <boxGeometry args={[ribW * 0.9, 0.075, ribW * 0.9]} />
        </mesh>
        <mesh position={[-w * 0.19, 0.03, 0]} rotation={[0, 0, 0.28]} material={mats.ribbon}>
          <boxGeometry args={[w * 0.26, 0.07, ribW * 0.85]} />
        </mesh>
        <mesh position={[w * 0.19, 0.03, 0]} rotation={[0, 0, -0.28]} material={mats.ribbon}>
          <boxGeometry args={[w * 0.26, 0.07, ribW * 0.85]} />
        </mesh>
      </group>
    </group>
  );
}
