import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface NewYearFireworksProps {
  lowMotion: boolean;
}

const BURST_COUNT = 3;
const SPARKS_PER_BURST = 20;
const TOTAL = BURST_COUNT * SPARKS_PER_BURST;

interface BurstConfig {
  x: number;
  y: number;
  z: number;
  period: number;
  offset: number;
  color: string;
}

const BURSTS: BurstConfig[] = [
  { x: -1.6, y: 5.1, z: -27.5, period: 3.8, offset: 0.0, color: '#FFE39E' },
  { x: 1.5, y: 5.6, z: -29.5, period: 4.3, offset: 1.4, color: '#F7B8CC' },
  { x: -0.2, y: 6.0, z: -31.5, period: 4.6, offset: 2.7, color: '#FFF5E6' }
];

/**
 * Lightweight instanced voxel fireworks bursting gently behind the cottage
 * in the starry New Year sky. Zero audio, zero allocations in useFrame.
 */
export default function NewYearFireworks({ lowMotion }: NewYearFireworksProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const sparkGeo = useMemo(() => new THREE.BoxGeometry(0.14, 0.14, 0.14), []);
  const sparkMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#FFFFFF',
        transparent: true,
        opacity: 0.92
      }),
    []
  );

  // Precomputed spherical unit burst directions
  const directions = useMemo(() => {
    const arr: THREE.Vector3[] = [];
    for (let b = 0; b < BURST_COUNT; b += 1) {
      for (let i = 0; i < SPARKS_PER_BURST; i += 1) {
        const theta = (Math.PI * 2 * i) / SPARKS_PER_BURST + (b * 0.37);
        const phi = 0.28 + ((i % 4) / 3) * 1.1;
        const speed = 1.65 + ((i * 7) % 5) * 0.26;
        arr.push(
          new THREE.Vector3(
            Math.cos(theta) * Math.sin(phi) * speed,
            Math.cos(phi) * speed * 0.85,
            Math.sin(theta) * Math.sin(phi) * speed * 0.35
          )
        );
      }
    }
    return arr;
  }, []);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const c = new THREE.Color();
    for (let b = 0; b < BURST_COUNT; b += 1) {
      c.set(BURSTS[b].color);
      for (let i = 0; i < SPARKS_PER_BURST; i += 1) {
        mesh.setColorAt(b * SPARKS_PER_BURST + i, c);
      }
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, []);

  useEffect(() => {
    return () => {
      sparkGeo.dispose();
      sparkMat.dispose();
    };
  }, [sparkGeo, sparkMat]);

  useFrame((state) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const t = state.clock.elapsedTime;

    for (let b = 0; b < BURST_COUNT; b += 1) {
      const cfg = BURSTS[b];
      const localT = lowMotion ? 0.55 : (t + cfg.offset) % cfg.period;
      const active = localT < 2.15;
      const u = localT / 2.15;
      const easeOut = 1 - Math.pow(1 - u, 2.2);
      const scale = active ? Math.max(0.001, (1 - u) * (u < 0.1 ? u * 10 : 1.05)) : 0.0001;

      for (let i = 0; i < SPARKS_PER_BURST; i += 1) {
        const idx = b * SPARKS_PER_BURST + i;
        const dir = directions[idx];
        dummy.position.set(
          cfg.x + dir.x * easeOut,
          cfg.y + dir.y * easeOut - u * u * 0.85,
          cfg.z + dir.z * easeOut
        );
        dummy.rotation.set(t * 1.2 + i, t * 0.8, 0);
        dummy.scale.setScalar(scale);
        dummy.updateMatrix();
        mesh.setMatrixAt(idx, dummy.matrix);
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return <instancedMesh ref={meshRef} args={[sparkGeo, sparkMat, TOTAL]} />;
}
