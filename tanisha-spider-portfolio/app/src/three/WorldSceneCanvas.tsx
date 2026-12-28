import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import VoxelCharacter from './Character/VoxelCharacter';
import MinecraftWorld, { WORLD_WAYPOINTS } from './Environment/MinecraftWorld';
import CozyLighting from './Lighting/CozyLighting';
import CherryParticles from './Particles/CherryParticles';
import ErrorBoundary from '../components/ui/ErrorBoundary';
import { isWebGLAvailable } from '../utils/webgl';
import type { NormalizedPointer } from '../hooks/usePointerNormalized';
import type { WorldTheme } from './textures/worldTextures';
import type { OutfitId } from '../data/outfits';

export interface WorldSceneCanvasProps {
  pointerRef: React.MutableRefObject<NormalizedPointer>;
  activeSection: string;
  lowMotion: boolean;
  waveTrigger: number;
  spinTrigger: number;
  theme: WorldTheme;
  isAngry: boolean;
  isZombie: boolean;
  outfit: OutfitId;
  onCharacterClick: () => void;
  onReady?: () => void;
}

/**
 * Single persistent gradient sky dome updating uniforms directly in place
 * -> zero shader recompilation when toggling Night Snow / Cherry Day!
 */
function SkyDome({ theme }: { theme: WorldTheme }) {
  const skyMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          topColor: { value: new THREE.Color('#101226') },
          midColor: { value: new THREE.Color('#24203C') },
          horizonColor: { value: new THREE.Color('#503A59') }
        },
        vertexShader: `
          varying vec3 vWorldPos;
          void main() {
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vWorldPos = wp.xyz;
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: `
          uniform vec3 topColor;
          uniform vec3 midColor;
          uniform vec3 horizonColor;
          varying vec3 vWorldPos;
          void main() {
            float h = normalize(vWorldPos).y;
            vec3 col = mix(horizonColor, midColor, smoothstep(-0.08, 0.25, h));
            col = mix(col, topColor, smoothstep(0.22, 0.72, h));
            gl_FragColor = vec4(col, 1.0);
          }
        `
      }),
    []
  );

  useEffect(() => {
    const isSnow = theme === 'newyear';
    skyMat.uniforms.topColor.value.set(isSnow ? '#101226' : '#4B3544');
    skyMat.uniforms.midColor.value.set(isSnow ? '#24203C' : '#96677B');
    skyMat.uniforms.horizonColor.value.set(isSnow ? '#503A59' : '#E8B7C4');
  }, [theme, skyMat]);

  useEffect(() => () => skyMat.dispose(), [skyMat]);

  return (
    <mesh material={skyMat} scale={[68, 68, 68]}>
      <sphereGeometry args={[1, 14, 10]} />
    </mesh>
  );
}

function WalkthroughCamera({
  charPosRef,
  pointerRef,
  activeSection,
  lowMotion,
  isMobile
}: {
  charPosRef: React.MutableRefObject<THREE.Vector3>;
  pointerRef: React.MutableRefObject<NormalizedPointer>;
  activeSection: string;
  lowMotion: boolean;
  isMobile: boolean;
}) {
  const { camera } = useThree();
  const lookTarget = useRef(new THREE.Vector3(0.4, 1.05, -0.5));
  const initialized = useRef(false);

  useFrame((_, rawDelta) => {
    const dt = Math.min(0.05, rawDelta);
    const cp = charPosRef.current;
    const wp = WORLD_WAYPOINTS.find((w) => w.id === activeSection) ?? WORLD_WAYPOINTS[0];
    const p = pointerRef.current;

    const desiredCamX = isMobile ? cp.x * 0.2 : cp.x * 0.14 + (p.active && !lowMotion ? p.x * 0.28 : 0);
    const desiredCamY = isMobile ? 2.15 : 2.02 + (p.active && !lowMotion ? -p.y * 0.12 : 0);
    const desiredCamZ = cp.z + (isMobile ? 7.35 : 5.95);

    const desiredLookX = isMobile ? cp.x * 0.12 : wp.cardSide === 'left' ? 0.15 : -0.15;
    const desiredLookY = isMobile ? 0.35 : 1.18;
    const desiredLookZ = cp.z - 0.85;

    if (!initialized.current || lowMotion) {
      camera.position.set(desiredCamX, desiredCamY, desiredCamZ);
      lookTarget.current.set(desiredLookX, desiredLookY, desiredLookZ);
      camera.lookAt(lookTarget.current);
      initialized.current = true;
      return;
    }

    camera.position.x = THREE.MathUtils.damp(camera.position.x, desiredCamX, 3.8, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, desiredCamY, 3.8, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, desiredCamZ, 4.2, dt);

    lookTarget.current.x = THREE.MathUtils.damp(lookTarget.current.x, desiredLookX, 4.0, dt);
    lookTarget.current.y = THREE.MathUtils.damp(lookTarget.current.y, desiredLookY, 4.0, dt);
    lookTarget.current.z = THREE.MathUtils.damp(lookTarget.current.z, desiredLookZ, 4.5, dt);
    camera.lookAt(lookTarget.current);
  });

  return null;
}

function SkyFollowDome({
  charPosRef,
  theme
}: {
  charPosRef: React.MutableRefObject<THREE.Vector3>;
  theme: WorldTheme;
}) {
  const ref = useRef<THREE.Group>(null);
  useFrame(() => {
    if (ref.current) {
      ref.current.position.z = charPosRef.current.z;
    }
  });
  return (
    <group ref={ref}>
      <SkyDome theme={theme} />
    </group>
  );
}

function SceneReadySignal({ onReady }: { onReady?: () => void }) {
  const fired = useRef(false);
  useEffect(() => {
    if (!fired.current) {
      fired.current = true;
      requestAnimationFrame(() => onReady?.());
    }
  }, [onReady]);
  return null;
}

export default function WorldSceneCanvas({
  pointerRef,
  activeSection,
  lowMotion,
  waveTrigger,
  spinTrigger,
  theme,
  isAngry,
  isZombie,
  outfit,
  onCharacterClick,
  onReady
}: WorldSceneCanvasProps) {
  const [webglOk, setWebglOk] = useState(true);
  const [contextLost, setContextLost] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const charPosRef = useRef(new THREE.Vector3(WORLD_WAYPOINTS[0].x, 0, WORLD_WAYPOINTS[0].z));

  useEffect(() => {
    setWebglOk(isWebGLAvailable());
    const mq = window.matchMedia('(max-width: 960px)');
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  if (!webglOk || contextLost) {
    return <div className="world-canvas-static-fallback" aria-hidden="true" />;
  }

  return (
    <ErrorBoundary fallback={<div className="world-canvas-static-fallback" aria-hidden="true" />}>
      <div className="world-canvas-bg" aria-hidden="true">
        <Canvas
          shadows
          dpr={isMobile ? [1, 1.25] : [1, 1.5]}
          camera={{ position: [0.22, 2.02, 5.95], fov: isMobile ? 44 : 38, near: 0.1, far: 120 }}
          gl={{ antialias: !isMobile, alpha: false, powerPreference: 'high-performance' }}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener('webglcontextlost', (e) => {
              e.preventDefault();
              setContextLost(true);
            });
          }}
          style={{ width: '100%', height: '100%', display: 'block' }}
        >
          <color attach="background" args={[theme === 'newyear' ? '#1E1B33' : '#6E4F5E']} />
          <SkyFollowDome charPosRef={charPosRef} theme={theme} />
          <CozyLighting focusPosRef={charPosRef} theme={theme} />
          {/* Never key by theme -> instant zero-flicker material swap! */}
          <MinecraftWorld lowMotion={lowMotion} theme={theme} />
          <VoxelCharacter
            pointerRef={pointerRef}
            activeSection={activeSection}
            lowMotion={lowMotion}
            waveTrigger={waveTrigger}
            spinTrigger={spinTrigger}
            isMobile={isMobile}
            isAngry={isAngry}
            isZombie={isZombie}
            outfit={outfit}
            charPosRef={charPosRef}
            onCharacterClick={onCharacterClick}
          />
          <CherryParticles
            lowMotion={lowMotion}
            isMobile={isMobile}
            theme={theme}
            focusPosRef={charPosRef}
          />
          <WalkthroughCamera
            charPosRef={charPosRef}
            pointerRef={pointerRef}
            activeSection={activeSection}
            lowMotion={lowMotion}
            isMobile={isMobile}
          />
          <SceneReadySignal onReady={onReady} />
        </Canvas>
      </div>
    </ErrorBoundary>
  );
}
