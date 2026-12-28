import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { WorldTheme } from '../textures/worldTextures';

interface CherryParticlesProps {
  lowMotion: boolean;
  isMobile: boolean;
  theme: WorldTheme;
  focusPosRef?: React.MutableRefObject<THREE.Vector3>;
}

/**
 * Dual pre-allocated instanced particle system.
 * Both cherry petals and winter snowflakes stay mounted and toggle via `visible`
 * for instant zero-reallocation theme switching!
 */
export default function CherryParticles({
  lowMotion,
  isMobile,
  theme,
  focusPosRef
}: CherryParticlesProps) {
  const isSnow = theme === 'newyear';
  const wrapRef = useRef<THREE.Group>(null);
  const snowMeshRef = useRef<THREE.InstancedMesh>(null);
  const petalMeshRef = useRef<THREE.InstancedMesh>(null);
  const starMeshRef = useRef<THREE.InstancedMesh>(null);

  const snowCount = lowMotion ? 16 : isMobile ? 30 : 56;
  const petalCount = lowMotion ? 12 : isMobile ? 22 : 40;
  const starCount = lowMotion ? 14 : isMobile ? 24 : 44;

  const assets = useMemo(
    () => ({
      snowGeo: new THREE.BoxGeometry(0.048, 0.048, 0.048),
      snowMat: new THREE.MeshBasicMaterial({ color: '#F2F7FF' }),
      petalGeo: new THREE.BoxGeometry(0.095, 0.025, 0.072),
      petalMat: new THREE.MeshBasicMaterial({ color: '#F7C2D2' }),
      starGeo: new THREE.BoxGeometry(0.055, 0.055, 0.055),
      starMat: new THREE.MeshBasicMaterial({ color: '#FFF5D6' })
    }),
    []
  );

  const makeDrops = (count: number, snow: boolean) =>
    Array.from({ length: count }, () => ({
      x: (Math.random() - 0.5) * 11,
      y: Math.random() * 5.8,
      z: snow ? -10 + Math.random() * 11.8 : -8 + Math.random() * 10,
      speedY: snow ? 0.34 + Math.random() * 0.34 : 0.24 + Math.random() * 0.28,
      swayOffset: Math.random() * Math.PI * 2,
      swaySpeed: 0.75 + Math.random() * 0.9,
      rotSpeed: 0.8 + Math.random() * 1.4
    }));

  const snowDrops = useMemo(() => makeDrops(snowCount, true), [snowCount]);
  const petalDrops = useMemo(() => makeDrops(petalCount, false), [petalCount]);

  const stars = useMemo(
    () =>
      Array.from({ length: starCount }, () => ({
        x: (Math.random() - 0.5) * 16,
        y: 1.2 + Math.random() * 5.6,
        z: -2.0 - Math.random() * 16,
        phase: Math.random() * Math.PI * 2,
        speed: 1.1 + Math.random() * 1.9
      })),
    [starCount]
  );

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useEffect(() => {
    return () => {
      assets.snowGeo.dispose();
      assets.snowMat.dispose();
      assets.petalGeo.dispose();
      assets.petalMat.dispose();
      assets.starGeo.dispose();
      assets.starMat.dispose();
    };
  }, [assets]);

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

    const activeMesh = isSnow ? snowMeshRef.current : petalMeshRef.current;
    const activeDrops = isSnow ? snowDrops : petalDrops;
    if (activeMesh) {
      for (let i = 0; i < activeDrops.length; i += 1) {
        const pt = activeDrops[i];
        if (!lowMotion) {
          pt.y -= pt.speedY * dt;
          if (pt.y < -0.2) {
            pt.y = 5.6;
            pt.x = (Math.random() - 0.5) * 11;
          }
        }
        dummy.position.set(pt.x + Math.sin(t * pt.swaySpeed + pt.swayOffset) * 0.28, pt.y, pt.z);
        dummy.rotation.set(t * pt.rotSpeed, t * pt.rotSpeed * 0.7, pt.swayOffset);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        activeMesh.setMatrixAt(i, dummy.matrix);
      }
      activeMesh.instanceMatrix.needsUpdate = true;
    }

    const sMesh = starMeshRef.current;
    if (sMesh) {
      for (let i = 0; i < stars.length; i += 1) {
        const st = stars[i];
        const pulse = lowMotion ? 0.85 : 0.4 + Math.abs(Math.sin(t * st.speed + st.phase)) * (isSnow ? 1.05 : 0.75);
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
      <instancedMesh ref={snowMeshRef} visible={isSnow} args={[assets.snowGeo, assets.snowMat, snowCount]} />
      <instancedMesh ref={petalMeshRef} visible={!isSnow} args={[assets.petalGeo, assets.petalMat, petalCount]} />
      <instancedMesh ref={starMeshRef} args={[assets.starGeo, assets.starMat, starCount]} />
    </group>
  );
}
