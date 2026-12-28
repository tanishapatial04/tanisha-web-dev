import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface CuteSnowmanProps {
  position: [number, number, number];
  rotationY?: number;
  scale?: number;
  lowMotion: boolean;
}

/**
 * Adorable Minecraft-inspired voxel Snowman wearing a dusty-pink pastel scarf,
 * cocoa top hat with gold New Year ribbon, rosy cheeks, and tiny orange carrot nose.
 * Zero Christmas/Santa styling — pure cozy winter New Year charm!
 */
export default function CuteSnowman({
  position,
  rotationY = 0,
  scale = 1,
  lowMotion
}: CuteSnowmanProps) {
  const rootRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);

  const mats = useMemo(
    () => ({
      snow: new THREE.MeshStandardMaterial({ color: '#F2F6FC', roughness: 0.85 }),
      snowShade: new THREE.MeshStandardMaterial({ color: '#DFE8F4', roughness: 0.88 }),
      coal: new THREE.MeshStandardMaterial({ color: '#2B242B', roughness: 0.9 }),
      cheek: new THREE.MeshStandardMaterial({
        color: '#F4A9BC',
        emissive: '#DF829E',
        emissiveIntensity: 0.2,
        roughness: 0.8
      }),
      carrot: new THREE.MeshStandardMaterial({ color: '#F28E49', roughness: 0.78 }),
      scarf: new THREE.MeshStandardMaterial({ color: '#F3B8CA', roughness: 0.82 }),
      scarfAccent: new THREE.MeshStandardMaterial({ color: '#DF91AB', roughness: 0.82 }),
      hat: new THREE.MeshStandardMaterial({ color: '#3B2F39', roughness: 0.88 }),
      hatBand: new THREE.MeshStandardMaterial({
        color: '#FFE3A0',
        emissive: '#E6B85C',
        emissiveIntensity: 0.35,
        roughness: 0.55
      }),
      stick: new THREE.MeshStandardMaterial({ color: '#634740', roughness: 0.95 })
    }),
    []
  );

  useEffect(() => {
    return () => {
      Object.values(mats).forEach((m) => m.dispose());
    };
  }, [mats]);

  useFrame((state) => {
    if (lowMotion) return;
    const t = state.clock.elapsedTime;
    if (rootRef.current) {
      rootRef.current.rotation.z = Math.sin(t * 1.4 + position[2]) * 0.035;
    }
    if (headRef.current) {
      headRef.current.rotation.y = Math.sin(t * 0.9 + position[0]) * 0.14;
      headRef.current.rotation.z = Math.cos(t * 1.1 + position[2]) * 0.05;
    }
    if (leftArmRef.current && rightArmRef.current) {
      leftArmRef.current.rotation.z = -0.58 + Math.sin(t * 2.2) * 0.08;
      rightArmRef.current.rotation.z = 0.58 - Math.sin(t * 2.2 + 0.5) * 0.08;
    }
  });

  return (
    <group ref={rootRef} position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {/* Bottom tier (flush at y = 0) */}
      <mesh position={[0, 0.25, 0]} castShadow receiveShadow material={mats.snowShade}>
        <boxGeometry args={[0.62, 0.5, 0.62]} />
      </mesh>
      <mesh position={[0, 0.28, 0.315]} material={mats.coal}>
        <boxGeometry args={[0.06, 0.06, 0.03]} />
      </mesh>

      {/* Middle torso tier */}
      <mesh position={[0, 0.72, 0]} castShadow receiveShadow material={mats.snow}>
        <boxGeometry args={[0.48, 0.46, 0.48]} />
      </mesh>
      {/* Coal coat buttons */}
      <mesh position={[0, 0.78, 0.245]} material={mats.coal}>
        <boxGeometry args={[0.055, 0.055, 0.03]} />
      </mesh>
      <mesh position={[0, 0.64, 0.245]} material={mats.coal}>
        <boxGeometry args={[0.055, 0.055, 0.03]} />
      </mesh>

      {/* Cozy dusty-pink knit scarf + dangling tail */}
      <mesh position={[0, 0.96, 0]} castShadow material={mats.scarf}>
        <boxGeometry args={[0.54, 0.1, 0.54]} />
      </mesh>
      <mesh position={[0.14, 0.79, 0.265]} rotation={[0, 0, -0.06]} material={mats.scarf}>
        <boxGeometry args={[0.11, 0.3, 0.05]} />
      </mesh>
      <mesh position={[0.14, 0.64, 0.265]} material={mats.scarfAccent}>
        <boxGeometry args={[0.11, 0.05, 0.055]} />
      </mesh>

      {/* Cute twig arms */}
      <group ref={leftArmRef} position={[-0.25, 0.8, 0]} rotation={[0, 0, -0.58]}>
        <mesh position={[-0.18, 0, 0]} castShadow material={mats.stick}>
          <boxGeometry args={[0.38, 0.055, 0.055]} />
        </mesh>
        <mesh position={[-0.31, 0.06, 0]} rotation={[0, 0, 0.6]} material={mats.stick}>
          <boxGeometry args={[0.14, 0.04, 0.04]} />
        </mesh>
      </group>
      <group ref={rightArmRef} position={[0.25, 0.8, 0]} rotation={[0, 0, 0.58]}>
        <mesh position={[0.18, 0, 0]} castShadow material={mats.stick}>
          <boxGeometry args={[0.38, 0.055, 0.055]} />
        </mesh>
        <mesh position={[0.31, 0.06, 0]} rotation={[0, 0, -0.6]} material={mats.stick}>
          <boxGeometry args={[0.14, 0.04, 0.04]} />
        </mesh>
      </group>

      {/* Head group */}
      <group ref={headRef} position={[0, 1.01, 0]}>
        <mesh position={[0, 0.19, 0]} castShadow receiveShadow material={mats.snow}>
          <boxGeometry args={[0.38, 0.38, 0.38]} />
        </mesh>

        {/* Glossy coal eyes */}
        <mesh position={[-0.085, 0.23, 0.195]} material={mats.coal}>
          <boxGeometry args={[0.055, 0.065, 0.02]} />
        </mesh>
        <mesh position={[0.085, 0.23, 0.195]} material={mats.coal}>
          <boxGeometry args={[0.055, 0.065, 0.02]} />
        </mesh>
        {/* Tiny eye sparkle highlights */}
        <mesh position={[-0.075, 0.248, 0.207]} material={mats.snow}>
          <boxGeometry args={[0.018, 0.018, 0.01]} />
        </mesh>
        <mesh position={[0.095, 0.248, 0.207]} material={mats.snow}>
          <boxGeometry args={[0.018, 0.018, 0.01]} />
        </mesh>

        {/* Rosy blush cheeks */}
        <mesh position={[-0.125, 0.155, 0.195]} material={mats.cheek}>
          <boxGeometry args={[0.065, 0.038, 0.016]} />
        </mesh>
        <mesh position={[0.125, 0.155, 0.195]} material={mats.cheek}>
          <boxGeometry args={[0.065, 0.038, 0.016]} />
        </mesh>

        {/* Cute blocky orange carrot nose */}
        <mesh position={[0, 0.175, 0.265]} material={mats.carrot}>
          <boxGeometry args={[0.06, 0.055, 0.16]} />
        </mesh>

        {/* Tiny coal smile */}
        <mesh position={[-0.05, 0.105, 0.195]} material={mats.coal}>
          <boxGeometry args={[0.03, 0.028, 0.015]} />
        </mesh>
        <mesh position={[0, 0.092, 0.195]} material={mats.coal}>
          <boxGeometry args={[0.042, 0.028, 0.015]} />
        </mesh>
        <mesh position={[0.05, 0.105, 0.195]} material={mats.coal}>
          <boxGeometry args={[0.03, 0.028, 0.015]} />
        </mesh>

        {/* Jaunty dark-cocoa voxel top hat with champagne-gold New Year band */}
        <group position={[0.02, 0.39, 0]} rotation={[0.04, 0, -0.09]}>
          <mesh position={[0, 0, 0]} castShadow material={mats.hat}>
            <boxGeometry args={[0.48, 0.05, 0.48]} />
          </mesh>
          <mesh position={[0, 0.06, 0]} castShadow material={mats.hatBand}>
            <boxGeometry args={[0.31, 0.06, 0.31]} />
          </mesh>
          <mesh position={[0, 0.18, 0]} castShadow material={mats.hat}>
            <boxGeometry args={[0.3, 0.22, 0.3]} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
