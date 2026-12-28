import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createPinkieMaterials, type CharacterMaterialSet } from '../textures/characterTextures';
import { getOutfit, type OutfitId } from '../../data/outfits';
import { getPathX, WORLD_WAYPOINTS, type WorldWaypoint } from '../Environment/MinecraftWorld';
import type { NormalizedPointer } from '../../hooks/usePointerNormalized';

interface HeartParticle {
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
  rotSpeed: number;
  scale: number;
}

export interface VoxelCharacterProps {
  pointerRef: React.MutableRefObject<NormalizedPointer>;
  activeSection: string;
  lowMotion: boolean;
  waveTrigger: number;
  spinTrigger?: number;
  isMobile?: boolean;
  isAngry?: boolean;
  isZombie?: boolean;
  outfit?: OutfitId;
  charPosRef?: React.MutableRefObject<THREE.Vector3>;
  onCharacterClick: () => void;
  onHoverChange?: (hovering: boolean) => void;
}

const MAX_HEARTS = 14;
const SPIN_DURATION = 0.78;
const ARRIVE_EPS = 0.06;

function normalizeAngle(rad: number): number {
  let a = rad;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function getWaypoint(id: string): WorldWaypoint {
  return WORLD_WAYPOINTS.find((w) => w.id === id) ?? WORLD_WAYPOINTS[0];
}

/**
 * Modular Minecraft-inspired 3D voxel character ("Pinkie") matching the
 * user's uploaded reference sheet with pixel-crisp NearestFilter textures.
 *
 * World Walkthrough Mode:
 * - Walks along the winding cobblestone path (getPathX(z)) toward each section waypoint
 *   with an authentic swinging limb Minecraft walk cycle + step bob.
 * - Upon arriving at a new section (or when Spin is pressed), performs a joyful 360-degree
 *   spin showcasing her front outfit and large 3D back bow, spawns pixel hearts, and
 *   presents the adjacent section card with a directional arm gesture.
 */
export default function VoxelCharacter({
  pointerRef,
  activeSection,
  lowMotion,
  waveTrigger,
  spinTrigger = 0,
  isMobile = false,
  isAngry = false,
  isZombie = false,
  outfit = 'blush',
  charPosRef,
  onCharacterClick,
  onHoverChange
}: VoxelCharacterProps) {
  // Lazy per-outfit material cache (created once on first select, zero flicker on repeat swaps!)
  const outfitCacheRef = useRef<Partial<Record<OutfitId, CharacterMaterialSet>>>({});
  const getOutfitMats = (id: OutfitId): CharacterMaterialSet => {
    let cached = outfitCacheRef.current[id];
    if (!cached) {
      cached = createPinkieMaterials(id);
      outfitCacheRef.current[id] = cached;
    }
    return cached;
  };
  const initialMats = useMemo(() => getOutfitMats(outfit), []); // eslint-disable-line react-hooks/exhaustive-deps

  const sharedGeos = useMemo(
    () => ({
      heartBox: new THREE.BoxGeometry(0.07, 0.07, 0.036),
      lidPlane: new THREE.BoxGeometry(0.115, 0.13, 0.012),
      bowLoop: new THREE.BoxGeometry(0.095, 0.065, 0.04),
      bowTail: new THREE.BoxGeometry(0.042, 0.11, 0.03),
      bowKnot: new THREE.BoxGeometry(0.055, 0.055, 0.05),
      sideLock: new THREE.BoxGeometry(0.085, 0.34, 0.065),
      clipEar: new THREE.BoxGeometry(0.095, 0.065, 0.065),
      collarFlap: new THREE.BoxGeometry(0.08, 0.18, 0.025),
      angryBrow: new THREE.BoxGeometry(0.145, 0.038, 0.024)
    }),
    []
  );

  const solidMats = useMemo(
    () => ({
      skinLid: new THREE.MeshStandardMaterial({ color: '#F4D5D1', roughness: 0.9 }),
      pinkBow: new THREE.MeshStandardMaterial({ color: '#F3B8CA', roughness: 0.8 }),
      roseBow: new THREE.MeshStandardMaterial({ color: '#DF91AB', roughness: 0.8 }),
      blushTrim: new THREE.MeshStandardMaterial({ color: '#F8D4DD', roughness: 0.82 }),
      hairLock: new THREE.MeshStandardMaterial({ color: '#3E2E33', roughness: 0.9 }),
      angryBrowMat: new THREE.MeshStandardMaterial({ color: '#2E1F25', roughness: 0.9 }),
      heartMat: new THREE.MeshStandardMaterial({
        color: '#F28AA9',
        emissive: '#E06088',
        emissiveIntensity: 0.6,
        roughness: 0.45
      })
    }),
    []
  );

  useEffect(() => {
    const cache = outfitCacheRef.current;
    return () => {
      Object.values(cache).forEach((m) => m?.dispose());
      Object.values(sharedGeos).forEach((g) => g.dispose());
      Object.values(solidMats).forEach((m) => m.dispose());
    };
  }, [sharedGeos, solidMats]);

  // Articulated rig refs
  const rootRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const leftLidRef = useRef<THREE.Mesh>(null);
  const rightLidRef = useRef<THREE.Mesh>(null);
  const headMeshRef = useRef<THREE.Mesh>(null);
  const torsoMeshRef = useRef<THREE.Mesh>(null);
  const leftArmMeshRef = useRef<THREE.Mesh>(null);
  const rightArmMeshRef = useRef<THREE.Mesh>(null);
  const leftLegMeshRef = useRef<THREE.Mesh>(null);
  const rightLegMeshRef = useRef<THREE.Mesh>(null);
  const heartsGroupRef = useRef<THREE.Group>(null);
  const prevZombieRef = useRef(isZombie);
  const prevOutfitRef = useRef<OutfitId>(outfit);

  const [hovered, setHovered] = useState(false);

  const initialWp = WORLD_WAYPOINTS[0];

  // Mutable animation & locomotion state (zero React re-renders in useFrame!)
  const animState = useRef({
    time: 0,
    x: isMobile ? 0 : initialWp.x,
    z: initialWp.z,
    yaw: -0.18,
    walkPhase: 0,
    walking: false,
    spinElapsed: -1, // >= 0 while actively performing 360-degree arrival spin
    spinStartYaw: 0,
    spinEndYaw: -0.18,
    spinDir: 1,
    spinHeartsDone: false,
    dressSpinElapsed: -1, // >= 0 during half-spin showcase (180deg -> hold -> return)
    dressSpinStartYaw: 0,
    dressSpinHeartsDone: false,
    lastSpunSection: initialWp.id,
    waveTimer: 2.0, // Plays welcome wave once on mount
    clickBounce: 0,
    nextBlink: 2.2,
    blinkTimer: 0,
    lastWaveTrigger: waveTrigger,
    lastSpinTrigger: spinTrigger,
    hearts: [] as HeartParticle[]
  });

  const spawnHearts = (count = 6) => {
    const arr = animState.current.hearts;
    for (let i = 0; i < count; i += 1) {
      if (arr.length >= MAX_HEARTS) arr.shift();
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      arr.push({
        pos: new THREE.Vector3(
          Math.cos(angle) * 0.28,
          1.45 + Math.random() * 0.26,
          Math.sin(angle) * 0.24 + 0.08
        ),
        vel: new THREE.Vector3(
          Math.cos(angle) * (0.48 + Math.random() * 0.35),
          1.05 + Math.random() * 0.55,
          Math.sin(angle) * 0.32
        ),
        life: 0,
        maxLife: 1.2 + Math.random() * 0.45,
        rotSpeed: (Math.random() - 0.5) * 4.5,
        scale: 0.78 + Math.random() * 0.55
      });
    }
  };

  // Trigger replayable wave from UI button
  useEffect(() => {
    if (waveTrigger !== animState.current.lastWaveTrigger) {
      animState.current.lastWaveTrigger = waveTrigger;
      animState.current.waveTimer = 2.0;
    }
  }, [waveTrigger]);

  // Swap outfit textures + 3D bows/trim and trigger graceful HALF-SPIN dress showcase!
  useEffect(() => {
    const activeMats = getOutfitMats(outfit);
    const pal = getOutfit(outfit).palette;

    if (headMeshRef.current) {
      headMeshRef.current.material = isZombie ? activeMats.zombieHeadMats : activeMats.headMats;
    }
    if (torsoMeshRef.current) {
      torsoMeshRef.current.material = activeMats.torsoMats;
    }
    if (leftArmMeshRef.current) {
      leftArmMeshRef.current.material = isZombie ? activeMats.zombieLeftArmMats : activeMats.leftArmMats;
    }
    if (rightArmMeshRef.current) {
      rightArmMeshRef.current.material = isZombie ? activeMats.zombieRightArmMats : activeMats.rightArmMats;
    }
    if (leftLegMeshRef.current) {
      leftLegMeshRef.current.material = isZombie ? activeMats.zombieLeftLegMats : activeMats.leftLegMats;
    }
    if (rightLegMeshRef.current) {
      rightLegMeshRef.current.material = isZombie ? activeMats.zombieRightLegMats : activeMats.rightLegMats;
    }

    solidMats.pinkBow.color.set(pal.P);
    solidMats.roseBow.color.set(pal.d);
    solidMats.blushTrim.color.set(pal.q);
    solidMats.skinLid.color.set(isZombie ? '#8DC477' : '#F4D5D1');
    solidMats.heartMat.color.set(isZombie ? '#8BF56E' : pal.P);
    solidMats.heartMat.emissive.set(isZombie ? '#4DC43B' : pal.d);

    if (prevZombieRef.current !== isZombie) {
      prevZombieRef.current = isZombie;
      animState.current.clickBounce = 1.0;
      spawnHearts(lowMotion ? 5 : 11);
    }

    if (prevOutfitRef.current !== outfit) {
      prevOutfitRef.current = outfit;
      const st = animState.current;
      if (!lowMotion) {
        st.spinElapsed = -1;
        st.dressSpinElapsed = 0;
        st.dressSpinStartYaw = st.yaw;
        st.dressSpinHeartsDone = false;
      } else {
        spawnHearts(6);
      }
    }
  }, [isZombie, outfit, solidMats, lowMotion]); // eslint-disable-line react-hooks/exhaustive-deps

  // Trigger replayable 360-degree spin from UI button
  useEffect(() => {
    if (spinTrigger !== animState.current.lastSpinTrigger) {
      animState.current.lastSpinTrigger = spinTrigger;
      const st = animState.current;
      const wp = getWaypoint(activeSection);
      if (!lowMotion) {
        st.spinElapsed = 0;
        st.spinStartYaw = st.yaw;
        st.spinEndYaw = wp.cardSide === 'left' ? -0.2 : 0.2;
        st.spinDir = wp.cardSide === 'left' ? -1 : 1;
        st.spinHeartsDone = false;
      } else {
        spawnHearts(4);
      }
    }
  }, [spinTrigger, activeSection, lowMotion]);

  const handleClick = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    const st = animState.current;
    st.clickBounce = 1.0;
    st.waveTimer = 1.25;
    spawnHearts(lowMotion ? 3 : 8);
    onCharacterClick();
  };

  const handlePointerOver = () => {
    setHovered(true);
    onHoverChange?.(true);
  };

  const handlePointerOut = () => {
    setHovered(false);
    onHoverChange?.(false);
  };

  useFrame((_, rawDelta) => {
    const dt = Math.min(0.05, rawDelta);
    const st = animState.current;
    st.time += dt;

    const root = rootRef.current;
    const body = bodyRef.current;
    const head = headRef.current;
    const lArm = leftArmRef.current;
    const rArm = rightArmRef.current;
    const lLeg = leftLegRef.current;
    const rLeg = rightLegRef.current;
    if (!root || !body || !head || !lArm || !rArm || !lLeg || !rLeg) return;

    const wp = getWaypoint(activeSection);
    // Keep Pinkie centered horizontally on narrow mobile screens so she stays framed above cards
    const targetX = isMobile ? getPathX(wp.z) * 0.16 : wp.x;
    const targetZ = wp.z;
    const presentYaw = isMobile ? 0 : wp.cardSide === 'left' ? -0.2 : 0.2;

    const dz = targetZ - st.z;
    const absDz = Math.abs(dz);
    let moveSpeed = 0;

    if (lowMotion) {
      // Respect reduced motion: teleport cleanly to waypoint without continuous walking/spinning
      st.x = targetX;
      st.z = targetZ;
      st.yaw = presentYaw;
      st.walking = false;
      st.spinElapsed = -1;
      st.lastSpunSection = wp.id;
    } else if (absDz > ARRIVE_EPS) {
      st.walking = true;
      st.spinElapsed = -1;

      const prevX = st.x;
      const prevZ = st.z;
      // Smooth brisk Minecraft walk speed (~4.2 to 7.8 units/sec scaled by distance)
      const stepSpeed = Math.min(8.2, Math.max(3.6, absDz * 2.15));
      const step = Math.sign(dz) * Math.min(absDz, stepSpeed * dt);
      st.z += step;
      // Follow winding cobblestone path along X (blended near center on mobile)
      const pathX = getPathX(st.z);
      st.x = isMobile ? pathX * 0.16 : pathX;

      const dx = st.x - prevX;
      const movedDz = st.z - prevZ;
      moveSpeed = Math.hypot(dx, movedDz) / Math.max(dt, 0.001);

      // Rotate toward walking direction using shortest-angle wrapping
      if (moveSpeed > 0.05) {
        const walkYaw = Math.atan2(dx, movedDz);
        const diff = normalizeAngle(walkYaw - st.yaw);
        st.yaw += diff * Math.min(1, dt * 10);
      }

      st.walkPhase += dt * (6.8 + Math.min(5.5, moveSpeed * 0.85));
    } else {
      // Arrived at waypoint!
      st.x = THREE.MathUtils.damp(st.x, targetX, 10, dt);
      st.z = targetZ;

      if (st.walking) {
        st.walking = false;
      }

      // Kick off joyful 360-degree spin whenever arriving at a new section
      if (st.lastSpunSection !== wp.id) {
        st.lastSpunSection = wp.id;
        st.spinElapsed = 0;
        st.spinStartYaw = st.yaw;
        st.spinEndYaw = presentYaw;
        st.spinDir = wp.cardSide === 'left' ? -1 : 1;
        st.spinHeartsDone = false;
      }
    }

    // Update active 360-degree arrival spin OR 180-degree dress-showcase half spin
    let spinHop = 0;
    if (st.dressSpinElapsed >= 0) {
      st.dressSpinElapsed += dt;
      const t = st.dressSpinElapsed;
      const TURN_OUT = 0.48;
      const HOLD_END = 0.96;
      const DONE = 1.46;

      if (t < TURN_OUT) {
        const u = easeInOutCubic(t / TURN_OUT);
        st.yaw = st.dressSpinStartYaw + Math.PI * u;
        spinHop = Math.sin((t / TURN_OUT) * Math.PI) * 0.2;
      } else if (t < HOLD_END) {
        // Cute brief back-view hold showcasing the matching large 3D bow!
        st.yaw = st.dressSpinStartYaw + Math.PI + Math.sin((t - TURN_OUT) * 7) * 0.08;
        if (!st.dressSpinHeartsDone) {
          st.dressSpinHeartsDone = true;
          spawnHearts(9);
        }
      } else if (t < DONE) {
        const u = easeInOutCubic((t - HOLD_END) / (DONE - HOLD_END));
        const deltaBack = normalizeAngle(presentYaw - (st.dressSpinStartYaw + Math.PI));
        st.yaw = st.dressSpinStartYaw + Math.PI + (deltaBack > 0 ? deltaBack - Math.PI * 2 : deltaBack) * u;
        spinHop = Math.sin(((t - HOLD_END) / (DONE - HOLD_END)) * Math.PI) * 0.14;
      } else {
        st.dressSpinElapsed = -1;
        st.yaw = presentYaw;
      }
    } else if (st.spinElapsed >= 0) {
      st.spinElapsed += dt;
      const progress = Math.min(1, st.spinElapsed / SPIN_DURATION);
      const eased = easeInOutCubic(progress);
      const deltaToEnd = normalizeAngle(st.spinEndYaw - st.spinStartYaw);
      st.yaw = st.spinStartYaw + (deltaToEnd + st.spinDir * Math.PI * 2) * eased;
      spinHop = Math.sin(progress * Math.PI) * 0.24;

      if (!st.spinHeartsDone && progress >= 0.35) {
        st.spinHeartsDone = true;
        spawnHearts(8);
      }

      if (progress >= 1) {
        st.spinElapsed = -1;
        st.yaw = st.spinEndYaw;
      }
    } else if (!st.walking) {
      const p = pointerRef.current;
      const targetIdleYaw =
        presentYaw +
        (lowMotion ? 0 : Math.sin(st.time * 1.1) * 0.05) +
        (p.active && !lowMotion ? p.x * 0.1 : 0);
      const diff = normalizeAngle(targetIdleYaw - st.yaw);
      st.yaw += diff * Math.min(1, dt * 6);
    }

    // Publish live world position to camera & particle tracker
    if (charPosRef) {
      charPosRef.current.set(st.x, 0, st.z);
    }

    const p = pointerRef.current;
    const breath = lowMotion ? 0 : Math.sin(st.time * 2.1);
    const sway = lowMotion ? 0 : Math.sin(st.time * 1.1);

    // Click bounce spring decay
    if (st.clickBounce > 0) {
      st.clickBounce = Math.max(0, st.clickBounce - dt * 2.4);
    }
    const bounceY = Math.sin(st.clickBounce * Math.PI) * 0.24;
    const hoverLift = hovered && !lowMotion && !st.walking ? 0.045 : 0;
    const walkBob = st.walking ? Math.abs(Math.sin(st.walkPhase)) * 0.075 : 0;

    root.position.x = st.x;
    root.position.z = st.z;
    root.position.y = THREE.MathUtils.damp(
      root.position.y,
      walkBob + spinHop + hoverLift + bounceY + (st.walking ? 0 : breath * 0.015),
      14,
      dt
    );
    root.rotation.y = st.yaw;

    // Decide limb & head poses for Walk vs Spin vs Section Present!
    let targetLArmX = 0.05 + breath * 0.04;
    let targetLArmZ = -0.14; // outward left is negative Z on (0, -1, 0)
    let targetRArmX = -0.05 - breath * 0.04;
    let targetRArmZ = 0.14; // outward right is positive Z on (0, -1, 0)
    let targetLLegX = sway * 0.03;
    let targetRLegX = -sway * 0.03;
    let sectionTiltZ = 0;
    let sectionBodyPitch = 0;

    if (st.walking) {
      const swing = Math.sin(st.walkPhase);
      targetLLegX = swing * 0.68;
      targetRLegX = -swing * 0.68;
      targetLArmX = -swing * 0.56;
      targetRArmX = swing * 0.56;
      targetLArmZ = -0.12;
      targetRArmZ = 0.12;
      sectionBodyPitch = 0.08;
    } else if (st.spinElapsed >= 0 || st.dressSpinElapsed >= 0) {
      // Twirl arms slightly outward gracefully while showing off dress & back bow!
      targetLArmZ = -0.86;
      targetRArmZ = 0.86;
      targetLArmX = -0.22;
      targetRArmX = -0.22;
      sectionBodyPitch = -0.04;
    } else if (isZombie) {
      // Classic Minecraft zombie pose: both arms straight forward with spooky-cute waddle!
      targetLArmX = -1.52 + (lowMotion ? 0 : Math.sin(st.time * 3.8) * 0.12);
      targetRArmX = -1.52 - (lowMotion ? 0 : Math.sin(st.time * 3.8) * 0.12);
      targetLArmZ = -0.06;
      targetRArmZ = 0.06;
      sectionBodyPitch = 0.1;
      sectionTiltZ = 0.22 + (lowMotion ? 0 : Math.sin(st.time * 3.2) * 0.06);
    } else {
      // Directional section showcase poses pointing toward the HTML card!
      const isCardLeft = wp.cardSide === 'left';
      if (wp.pose === 'think') {
        sectionTiltZ = isCardLeft ? -0.06 : 0.06;
        if (isCardLeft) {
          targetLArmX = -0.46;
          targetLArmZ = -0.95;
          targetRArmX = -1.05;
          targetRArmZ = -0.18;
        } else {
          targetRArmX = -0.46;
          targetRArmZ = 0.95;
          targetLArmX = -1.05;
          targetLArmZ = 0.18;
        }
      } else if (wp.pose === 'curious') {
        sectionTiltZ = isCardLeft ? 0.07 : -0.07;
        sectionBodyPitch = 0.04;
        if (isCardLeft) {
          targetLArmX = -0.5;
          targetLArmZ = -1.1;
          targetRArmZ = 0.2;
        } else {
          targetRArmX = -0.5;
          targetRArmZ = 1.1;
          targetLArmZ = -0.2;
        }
      } else if (wp.pose === 'present') {
        // Big cheerful open-arm presentation gesture toward the section's content card
        if (isCardLeft) {
          targetLArmX = -0.58;
          targetLArmZ = -1.26;
          targetRArmX = -0.12;
          targetRArmZ = 0.28;
        } else {
          targetRArmX = -0.58;
          targetRArmZ = 1.26;
          targetLArmX = -0.12;
          targetLArmZ = -0.28;
        }
      } else {
        // Wave pose (Home & Contact)
        if (isCardLeft) {
          targetLArmX = -0.3;
          targetLArmZ = -0.58;
          targetRArmZ = 2.28 + (lowMotion ? 0 : Math.sin(st.time * 8.5) * 0.24);
          targetRArmX = -0.16;
        } else {
          targetRArmX = -0.3;
          targetRArmZ = 0.58;
          targetLArmZ = -2.28 - (lowMotion ? 0 : Math.sin(st.time * 8.5) * 0.24);
          targetLArmX = -0.16;
        }
      }
    }

    // Active replay wave / click wave overrides right arm outward & high (never while Zombie or dress spin!)
    if (st.waveTimer > 0 && !lowMotion && !st.walking && st.spinElapsed < 0 && st.dressSpinElapsed < 0 && !isZombie) {
      st.waveTimer = Math.max(0, st.waveTimer - dt);
      targetRArmZ = 2.38 + Math.sin(st.time * 11) * 0.26;
      targetRArmX = -0.18;
    }

    const legTuck = st.clickBounce > 0 ? Math.sin(st.clickBounce * Math.PI) * 0.3 : 0;

    // Head tracking (gentle when walking, expressive when stopped!)
    const targetHeadYaw = lowMotion || st.walking ? 0 : THREE.MathUtils.clamp(p.x * 0.45, -0.5, 0.5);
    const targetHeadPitch = lowMotion || st.walking ? 0 : THREE.MathUtils.clamp(-p.y * 0.24, -0.28, 0.26);
    const idleGlance = !p.active && !lowMotion && !st.walking ? Math.sin(st.time * 0.65) * 0.1 : 0;
    const hoverTilt = hovered && !lowMotion && !st.walking ? 0.11 : 0;

    body.rotation.y = THREE.MathUtils.damp(
      body.rotation.y,
      lowMotion || st.walking ? 0 : p.x * 0.12,
      7,
      dt
    );
    body.rotation.x = THREE.MathUtils.damp(
      body.rotation.x,
      sectionBodyPitch + (st.walking ? 0 : breath * 0.02),
      8,
      dt
    );
    body.rotation.z = THREE.MathUtils.damp(
      body.rotation.z,
      isZombie && !lowMotion
        ? Math.sin(st.time * 4.4) * 0.09
        : st.walking
          ? Math.sin(st.walkPhase) * 0.04
          : sway * 0.025,
      7,
      dt
    );

    const angryShake = isAngry && !isZombie && !lowMotion ? Math.sin(st.time * 28) * 0.14 : 0;
    head.rotation.y = THREE.MathUtils.damp(head.rotation.y, targetHeadYaw + idleGlance + angryShake, 8, dt);
    head.rotation.x = THREE.MathUtils.damp(head.rotation.x, targetHeadPitch + breath * 0.02, 8, dt);
    head.rotation.z = THREE.MathUtils.damp(
      head.rotation.z,
      sectionTiltZ + hoverTilt - (st.walking ? 0 : p.x * 0.04),
      7,
      dt
    );

    const dampArm = st.walking ? 13 : 8;
    lArm.rotation.x = THREE.MathUtils.damp(lArm.rotation.x, targetLArmX, dampArm, dt);
    lArm.rotation.z = THREE.MathUtils.damp(lArm.rotation.z, targetLArmZ, dampArm, dt);
    rArm.rotation.x = THREE.MathUtils.damp(rArm.rotation.x, targetRArmX, dampArm, dt);
    rArm.rotation.z = THREE.MathUtils.damp(rArm.rotation.z, targetRArmZ, dampArm, dt);

    const dampLeg = st.walking ? 14 : 9;
    lLeg.rotation.x = THREE.MathUtils.damp(lLeg.rotation.x, targetLLegX + legTuck, dampLeg, dt);
    rLeg.rotation.x = THREE.MathUtils.damp(rLeg.rotation.x, targetRLegX - legTuck * 0.6, dampLeg, dt);

    // Natural random eye blinking
    st.nextBlink -= dt;
    if (st.nextBlink <= 0 && !lowMotion) {
      st.blinkTimer = 0.16;
      st.nextBlink = 2.6 + Math.random() * 3.2;
    }
    let blinkAmt = 0;
    if (st.blinkTimer > 0) {
      st.blinkTimer = Math.max(0, st.blinkTimer - dt);
      blinkAmt = Math.sin((1 - st.blinkTimer / 0.16) * Math.PI);
    }
    if (leftLidRef.current && rightLidRef.current) {
      leftLidRef.current.scale.y = Math.max(0.001, blinkAmt);
      rightLidRef.current.scale.y = Math.max(0.001, blinkAmt);
      leftLidRef.current.visible = blinkAmt > 0.04;
      rightLidRef.current.visible = blinkAmt > 0.04;
    }

    // Update spin / click heart particle pool
    const hGroup = heartsGroupRef.current;
    if (hGroup) {
      for (let i = st.hearts.length - 1; i >= 0; i -= 1) {
        const hp = st.hearts[i];
        hp.life += dt;
        if (hp.life >= hp.maxLife) {
          st.hearts.splice(i, 1);
          continue;
        }
        hp.vel.y -= 1.3 * dt;
        hp.pos.addScaledVector(hp.vel, dt);
      }

      for (let i = 0; i < MAX_HEARTS; i += 1) {
        const child = hGroup.children[i] as THREE.Mesh | undefined;
        if (!child) continue;
        const hp = st.hearts[i];
        if (!hp) {
          child.visible = false;
          continue;
        }
        const fade = 1 - hp.life / hp.maxLife;
        child.visible = true;
        child.position.copy(hp.pos);
        child.rotation.y += hp.rotSpeed * dt;
        child.rotation.z = Math.sin(st.time * 4 + i) * 0.25;
        child.scale.setScalar(hp.scale * Math.max(0.01, fade));
      }
    }
  });

  // Scale: 1 voxel px = 0.0625 world units -> total height ~2.0, feet flush at y = 0
  return (
    <group
      ref={rootRef}
      position={[isMobile ? 0 : initialWp.x, 0, initialWp.z]}
      onClick={handleClick}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
    >
      {/* Left & Right Legs (hip pivot y = 0.75) */}
      <group ref={leftLegRef} position={[-0.128, 0.75, 0]}>
        <mesh ref={leftLegMeshRef} position={[0, -0.375, 0]} castShadow receiveShadow material={initialMats.leftLegMats}>
          <boxGeometry args={[0.25, 0.75, 0.25]} />
        </mesh>
      </group>
      <group ref={rightLegRef} position={[0.128, 0.75, 0]}>
        <mesh ref={rightLegMeshRef} position={[0, -0.375, 0]} castShadow receiveShadow material={initialMats.rightLegMats}>
          <boxGeometry args={[0.25, 0.75, 0.25]} />
        </mesh>
      </group>

      {/* Upper Body Group (waist pivot y = 0.75) */}
      <group ref={bodyRef} position={[0, 0.75, 0]}>
        <mesh ref={torsoMeshRef} position={[0, 0.375, 0]} castShadow receiveShadow material={initialMats.torsoMats}>
          <boxGeometry args={[0.5, 0.75, 0.25]} />
        </mesh>

        {/* 3D Front Bow */}
        <group position={[0, 0.59, 0.138]}>
          <mesh geometry={sharedGeos.bowKnot} material={solidMats.roseBow} />
          <mesh position={[-0.068, 0.008, 0]} geometry={sharedGeos.bowLoop} material={solidMats.pinkBow} />
          <mesh position={[0.068, 0.008, 0]} geometry={sharedGeos.bowLoop} material={solidMats.pinkBow} />
          <mesh position={[-0.04, -0.068, -0.006]} rotation={[0, 0, 0.22]} geometry={sharedGeos.bowTail} material={solidMats.pinkBow} />
          <mesh position={[0.04, -0.068, -0.006]} rotation={[0, 0, -0.22]} geometry={sharedGeos.bowTail} material={solidMats.pinkBow} />
        </group>

        {/* Large 3D Back Bow (showcased during walking & 360 spin!) */}
        <group position={[0, 0.48, -0.138]}>
          <mesh geometry={sharedGeos.bowKnot} material={solidMats.roseBow} />
          <mesh position={[-0.095, 0.02, 0]} scale={[1.28, 1.38, 1]} geometry={sharedGeos.bowLoop} material={solidMats.pinkBow} />
          <mesh position={[0.095, 0.02, 0]} scale={[1.28, 1.38, 1]} geometry={sharedGeos.bowLoop} material={solidMats.pinkBow} />
          <mesh position={[-0.055, -0.095, 0]} rotation={[0, 0, -0.28]} scale={[1.18, 1.38, 1]} geometry={sharedGeos.bowTail} material={solidMats.pinkBow} />
          <mesh position={[0.055, -0.095, 0]} rotation={[0, 0, 0.28]} scale={[1.18, 1.38, 1]} geometry={sharedGeos.bowTail} material={solidMats.pinkBow} />
        </group>

        {/* Open hoodie edge strips */}
        <mesh position={[-0.145, 0.46, 0.132]} geometry={sharedGeos.collarFlap} material={solidMats.blushTrim} />
        <mesh position={[0.145, 0.46, 0.132]} geometry={sharedGeos.collarFlap} material={solidMats.blushTrim} />

        {/* Oversized Left Arm (shoulder pivot) */}
        <group ref={leftArmRef} position={[-0.365, 0.69, 0]}>
          <mesh ref={leftArmMeshRef} position={[0, -0.32, 0]} castShadow receiveShadow material={initialMats.leftArmMats}>
            <boxGeometry args={[0.23, 0.72, 0.24]} />
          </mesh>
          <mesh position={[-0.005, -0.05, 0]} material={solidMats.blushTrim}>
            <boxGeometry args={[0.255, 0.14, 0.265]} />
          </mesh>
        </group>

        {/* Oversized Right Arm (shoulder pivot) */}
        <group ref={rightArmRef} position={[0.365, 0.69, 0]}>
          <mesh ref={rightArmMeshRef} position={[0, -0.32, 0]} castShadow receiveShadow material={initialMats.rightArmMats}>
            <boxGeometry args={[0.23, 0.72, 0.24]} />
          </mesh>
          <mesh position={[0.005, -0.05, 0]} material={solidMats.blushTrim}>
            <boxGeometry args={[0.255, 0.14, 0.265]} />
          </mesh>
        </group>

        {/* Head Group */}
        <group ref={headRef} position={[0, 0.75, 0]}>
          <mesh ref={headMeshRef} position={[0, 0.25, 0]} castShadow receiveShadow material={initialMats.headMats}>
            <boxGeometry args={[0.5, 0.5, 0.5]} />
          </mesh>
          <mesh position={[0, 0.255, 0]} material={initialMats.outerHairMats}>
            <boxGeometry args={[0.545, 0.545, 0.545]} />
          </mesh>
          <mesh position={[-0.245, -0.06, 0.14]} geometry={sharedGeos.sideLock} material={solidMats.hairLock} />
          <mesh position={[0.245, -0.06, 0.14]} geometry={sharedGeos.sideLock} material={solidMats.hairLock} />
          <mesh position={[-0.235, 0.515, 0.08]} scale={[1.25, 1.25, 1.15]} geometry={sharedGeos.clipEar} material={solidMats.pinkBow} />
          <mesh position={[0.235, 0.515, 0.08]} scale={[1.25, 1.25, 1.15]} geometry={sharedGeos.clipEar} material={solidMats.pinkBow} />
          {/* 3D furrowed angry voxel eyebrows (visible on click 3 warning + Zombie mode!) */}
          <mesh
            position={[-0.125, 0.275, 0.266]}
            rotation={[0, 0, -0.34]}
            visible={isAngry || isZombie}
            geometry={sharedGeos.angryBrow}
            material={solidMats.angryBrowMat}
          />
          <mesh
            position={[0.125, 0.275, 0.266]}
            rotation={[0, 0, 0.34]}
            visible={isAngry || isZombie}
            geometry={sharedGeos.angryBrow}
            material={solidMats.angryBrowMat}
          />
          <mesh ref={leftLidRef} position={[-0.125, 0.1875, 0.254]} visible={false} geometry={sharedGeos.lidPlane} material={solidMats.skinLid} />
          <mesh ref={rightLidRef} position={[0.125, 0.1875, 0.254]} visible={false} geometry={sharedGeos.lidPlane} material={solidMats.skinLid} />
        </group>
      </group>

      {/* Pooled stepped 3D voxel hearts for arrival spins & boops */}
      <group ref={heartsGroupRef}>
        {Array.from({ length: MAX_HEARTS }).map((_, idx) => (
          <group key={idx} visible={false}>
            <mesh position={[0, -0.025, 0]} geometry={sharedGeos.heartBox} material={solidMats.heartMat} />
            <mesh position={[-0.042, 0.022, 0]} scale={[0.72, 0.72, 1]} geometry={sharedGeos.heartBox} material={solidMats.heartMat} />
            <mesh position={[0.042, 0.022, 0]} scale={[0.72, 0.72, 1]} geometry={sharedGeos.heartBox} material={solidMats.heartMat} />
          </group>
        ))}
      </group>
    </group>
  );
}
