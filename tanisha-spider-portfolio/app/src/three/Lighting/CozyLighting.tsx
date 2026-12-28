import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { WorldTheme } from '../textures/worldTextures';

interface CozyLightingProps {
  focusPosRef?: React.MutableRefObject<THREE.Vector3>;
  theme: WorldTheme;
}

/**
 * Dual-mode lighting: golden-hour cherry blossoms OR cozy snowy starry night
 * with warm amber lantern glow around Pinkie and Snowy.
 */
export default function CozyLighting({ focusPosRef, theme }: CozyLightingProps) {
  const isSnow = theme === 'newyear';
  const keyLightRef = useRef<THREE.DirectionalLight>(null);
  const fillLightRef = useRef<THREE.PointLight>(null);
  const rimLightRef = useRef<THREE.DirectionalLight>(null);

  useFrame((_, rawDelta) => {
    const dt = Math.min(0.05, rawDelta);
    const fz = focusPosRef ? focusPosRef.current.z : 0;
    const fx = focusPosRef ? focusPosRef.current.x : 0;

    if (keyLightRef.current) {
      const targetZ = fz + 4.8;
      keyLightRef.current.position.z = THREE.MathUtils.damp(keyLightRef.current.position.z, targetZ, 5, dt);
      keyLightRef.current.target.position.set(fx * 0.35, 0, fz);
      keyLightRef.current.target.updateMatrixWorld();
    }

    if (rimLightRef.current) {
      rimLightRef.current.position.z = THREE.MathUtils.damp(rimLightRef.current.position.z, fz - 4.2, 5, dt);
      rimLightRef.current.target.position.set(0, 1, fz);
      rimLightRef.current.target.updateMatrixWorld();
    }

    if (fillLightRef.current) {
      fillLightRef.current.position.x = THREE.MathUtils.damp(fillLightRef.current.position.x, fx * 0.7 + (isSnow ? 0.5 : 0), 5, dt);
      fillLightRef.current.position.z = THREE.MathUtils.damp(fillLightRef.current.position.z, fz + 3.2, 5, dt);
    }
  });

  return (
    <>
      <fog attach="fog" args={[isSnow ? '#28223C' : '#C992A4', 17, 46]} />
      <hemisphereLight
        args={isSnow ? ['#B8C9F2', '#2E263D', 1.05] : ['#FFEAF0', '#5E474C', 1.35]}
      />
      <ambientLight intensity={isSnow ? 0.38 : 0.48} color={isSnow ? '#D8E3FA' : '#FFE9ED'} />

      {/* Moonlight cool key in New Year night, warm sunlight in Cherry day */}
      <directionalLight
        ref={keyLightRef}
        position={[4.5, 8.2, 5]}
        intensity={isSnow ? 1.15 : 1.55}
        color={isSnow ? '#E2ECFF' : '#FFF1E8'}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={1}
        shadow-camera-far={24}
        shadow-camera-left={-6.5}
        shadow-camera-right={6.5}
        shadow-camera-top={6.5}
        shadow-camera-bottom={-6.5}
        shadow-bias={-0.0006}
      />

      {/* Soft pink rim light highlighting Pinkie's hair clips & back bow */}
      <directionalLight
        ref={rimLightRef}
        position={[-3.5, 3.6, -4]}
        intensity={isSnow ? 0.85 : 0.95}
        color={isSnow ? '#F7BDD0' : '#FFD2E0'}
      />

      {/* Warm golden lantern glow moving with Pinkie so her face & hoodie stay radiant at night! */}
      <pointLight
        ref={fillLightRef}
        position={[1.2, 2.2, 3.2]}
        intensity={isSnow ? 1.65 : 0.9}
        color={isSnow ? '#FFDCA6' : '#FFF0EE'}
        distance={12}
      />
    </>
  );
}
