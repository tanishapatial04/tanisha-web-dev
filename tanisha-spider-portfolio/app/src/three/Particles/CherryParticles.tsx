import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface CherryParticlesProps {
  lowMotion: boolean;
  isMobile: boolean;
  focusPosRef?: React.MutableRefObject<THREE.Vector3>;
}

/**
 * Instanced falling cherry-blossom petals & twinkling pixel stars that follow
 * Pinkie smoothly along the valley Z axis so every biome feels magical.
 */
export default function CherryParticles({ lowMotion, isMobile, focusPosRef }: CherryParticlesProps) {
  const wrapRef = useRef<THREE.Group>(null);
  const petalMeshRef = useRef<THREE.InstancedMesh>(null);
  const starMeshRef = useRef<THREE.InstancedMesh>(null);

  const petalCount = lowMotion ? 14 : isMobile ? 28 : 54;
  const starCount = lowMotion ? 10 : isMobile ? 18 : 34;

  const { petalGeo, petalMat, starGeo, starMat } = useMemo(
    () => ({
      petalGeo: new THREE.BoxGeometry(0.1, 0.028, 0.075),
      petalMat: new THREE.MeshStandardMaterial({
        color: '#F7C2D2',
        emissive: '#DF91AB',
        emissiveIntensity: 0.25,
        roughness: 0.72
      }),
      starGeo: new THREE.BoxGeometry(0.055, 0.055, 0.055),
      starMat: new THREE.MeshStandardMaterial({
        color: '#FFF2F0',
        emissive: '#FCE7E6',
        emissiveIntensity: 0.9,
        roughness: 0.4
      })
    }),
    []
  );

  const petals = useMemo(
    () =>
      Array.from({ length: petalCount }, () => ({
        x: (Math.random() - 0.5) * 11,
        y: Math.random() * 5.6,
        z: (Math.random() - 0.5) * 12,
        speedY: 0.24 + Math.random() * 0.28,
        swayOffset: Math.random() * Math.PI * 2,
        swaySpeed: 0.8 + Math.random() * 0.95,
        rotSpeed: 0.9 + Math.random() * 1.4
      })),
    [petalCount]
  );

  const stars = useMemo(
    () =>
      Array.from({ length: starCount }, () => ({
        x: (Math.random() - 0.5) * 12.5,
        y: 0.6 + Math.random() * 4.8,
        z: -0.8 - Math.random() * 10,
        phase: Math.random() * Math.PI * 2,
        speed: 1.1 + Math.random() * 1.5
      })),
    [starCount]
  );

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useEffect(() => {
    return () => {
      petalGeo.dispose();
      petalMat.dispose();
      starGeo.dispose();
      starMat.dispose();
    };
  }, [petalGeo, petalMat, starGeo, starMat]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(0.05, rawDelta);
    const t = state.clock.elapsedTime;

    if (wrapRef.current && focusPosRef) {
      wrapRef.current.position.z = THREE.MathUtils.damp(
        wrapRef.current.position.z,
        focusPosRef.current.z,
        4.5,
        dt
      );
    }

    const pMesh = petalMeshRef.current;
    if (pMesh) {
      for (let i = 0; i < petals.length; i += 1) {
        const pt = petals[i];
        if (!lowMotion) {
          pt.y -= pt.speedY * dt;
          if (pt.y < -0.2) {
            pt.y = 5.4;
            pt.x = (Math.random() - 0.5) * 11;
          }
        }
        const sx = pt.x + Math.sin(t * pt.swaySpeed + pt.swayOffset) * 0.28;
        dummy.position.set(sx, pt.y, pt.z);
        dummy.rotation.set(t * pt.rotSpeed, t * pt.rotSpeed * 0.7, pt.swayOffset);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        pMesh.setMatrixAt(i, dummy.matrix);
      }
      pMesh.instanceMatrix.needsUpdate = true;
    }

    const sMesh = starMeshRef.current;
    if (sMesh) {
      for (let i = 0; i < stars.length; i += 1) {
        const st = stars[i];
        const pulse = lowMotion ? 0.8 : 0.45 + Math.abs(Math.sin(t * st.speed + st.phase)) * 0.8;
        dummy.position.set(st.x, st.y + (lowMotion ? 0 : Math.sin(t * 0.55 + st.phase) * 0.08), st.z);
        dummy.rotation.set(0, t * 0.45, Math.PI / 4);
        dummy.scale.setScalar(pulse);
        dummy.updateMatrix();
        sMesh.setMatrixAt(i, dummy.matrix);
      }
      sMesh.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group ref={wrapRef}>
      <instancedMesh ref={petalMeshRef} args={[petalGeo, petalMat, petalCount]} />
      <instancedMesh ref={starMeshRef} args={[starGeo, starMat, starCount]} />
    </group>
  );
}
