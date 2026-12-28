import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface CozyLightingProps {
  focusPosRef?: React.MutableRefObject<THREE.Vector3>;
}

/**
 * Golden-hour cherry-blossom lighting matching the cozy cocoa-blush palette.
 * Tracks Pinkie along Z so crisp soft shadows follow her into every biome.
 */
export default function CozyLighting({ focusPosRef }: CozyLightingProps) {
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
      fillLightRef.current.position.x = THREE.MathUtils.damp(fillLightRef.current.position.x, fx * 0.7, 5, dt);
      fillLightRef.current.position.z = THREE.MathUtils.damp(fillLightRef.current.position.z, fz + 3.2, 5, dt);
    }
  });

  return (
    <>
      {/* Soft rosy dusk fog blending distant terrain seamlessly into the horizon */}
      <fog attach="fog" args={['#C992A4', 18, 48]} />
      <hemisphereLight args={['#FFEAF0', '#5E474C', 1.35]} />
      <ambientLight intensity={0.48} color="#FFE9ED" />

      {/* Warm golden-pink sunlight casting crisp shadows around active biome */}
      <directionalLight
        ref={keyLightRef}
        position={[4.5, 8.2, 5]}
        intensity={1.55}
        color="#FFF1E8"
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
      <directionalLight ref={rimLightRef} position={[-3.5, 3.6, -4]} intensity={0.95} color="#FFD2E0" />

      {/* Gentle front fill moving with Pinkie so her eyes & hoodie stay bright */}
      <pointLight ref={fillLightRef} position={[1.2, 2.1, 3.2]} intensity={0.9} color="#FFF0EE" distance={10} />
    </>
  );
}
