"use client";

import { ContactShadows, RoundedBox, useTexture } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { Suspense, useEffect, useRef, type RefObject } from "react";
import * as THREE from "three";

/**
 * Where the laptop should be. Work.tsx drives these numbers from the
 * scroll (GSAP); the laptop eases toward them every frame, so it moves
 * like an object with weight instead of sticking to the scrollbar.
 */
export type StageState = {
  /** Turn around the vertical axis, radians. */
  spin: number;
  /** Lean forward or back, radians. */
  tilt: number;
  /** 0 = lid closed, 1 = lid open. */
  lid: number;
  x: number;
  y: number;
  /** Which screenshot is on the screen (rounded). */
  tex: number;
  /** Pointer position, -1..1. */
  px: number;
  py: number;
};

type Props = {
  images: string[];
  state: RefObject<StageState>;
  /** Render only while the section is near the viewport. */
  active: boolean;
  onReady?: () => void;
};

/**
 * A laptop built from simple shapes (no model file to download): an
 * aluminium base with a keyboard well and a trackpad, and a lid on a hinge
 * whose screen shows the current project's screenshot. Lit like a film
 * set: a key light, a red rim from behind on the left, a steel rim on the
 * right, and a soft contact shadow underneath.
 */
export default function LaptopStage({ images, state, active, onReady }: Props) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      frameloop={active ? "always" : "never"}
      camera={{ fov: 28, position: [0, 1.9, 9.6] }}
      gl={{ antialias: true, alpha: true }}
      onCreated={({ camera }) => camera.lookAt(0, 0.95, 0)}
      style={{ position: "absolute", inset: 0, zIndex: 2, pointerEvents: "none" }}
    >
      <ambientLight intensity={0.85} />
      <directionalLight position={[3, 6, 5]} intensity={2.6} />
      <directionalLight position={[-3, 3, 6]} intensity={0.9} color="#f5f1ea" />
      <pointLight position={[-4.5, 2.5, -2.5]} intensity={45} distance={16} color="#e11d2e" />
      <pointLight position={[4.5, 1.8, -3]} intensity={28} distance={16} color="#9fb3c2" />
      <Suspense fallback={null}>
        <Laptop images={images} state={state} onReady={onReady} />
      </Suspense>
      <ContactShadows position={[0, -0.01, 0]} opacity={0.6} scale={10} blur={2.8} far={3.2} />
    </Canvas>
  );
}

// Dark graphite, a little lighter than the scenes so the silhouette reads.
const SHELL = { color: "#3a3b42", metalness: 0.55, roughness: 0.38 } as const;

function Laptop({
  images,
  state,
  onReady,
}: {
  images: string[];
  state: RefObject<StageState>;
  onReady?: () => void;
}) {
  const textures = useTexture(images, (loaded) => {
    for (const texture of [loaded].flat()) {
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = 8;
      texture.needsUpdate = true;
    }
  });
  const group = useRef<THREE.Group>(null);
  const lid = useRef<THREE.Group>(null);
  const screen = useRef<THREE.MeshBasicMaterial>(null);
  const current = useRef<StageState | null>(null);
  const shown = useRef(-1);

  useEffect(() => {
    onReady?.();
  }, [textures, onReady]);

  useFrame((frame, delta) => {
    const target = state.current;
    if (!target || !group.current || !lid.current) return;
    if (!current.current) current.current = { ...target };
    const c = current.current;
    // Frame-rate independent easing toward the target.
    const k = 1 - Math.exp(-delta * 5.5);
    c.spin += (target.spin - c.spin) * k;
    c.tilt += (target.tilt - c.tilt) * k;
    c.lid += (target.lid - c.lid) * k;
    c.x += (target.x - c.x) * k;
    c.y += (target.y - c.y) * k;
    c.tex += (target.tex - c.tex) * k;
    c.px += (target.px - c.px) * k * 0.6;
    c.py += (target.py - c.py) * k * 0.6;

    // A slow breath, so it is never perfectly still.
    const t = frame.clock.elapsedTime;
    group.current.rotation.set(
      c.tilt + c.py * 0.07,
      c.spin + Math.sin(t * 0.55) * 0.05 + c.px * 0.2,
      Math.sin(t * 0.4) * 0.012,
    );
    group.current.position.set(c.x, c.y + Math.sin(t * 0.9) * 0.035, 0);
    lid.current.rotation.x = THREE.MathUtils.lerp(Math.PI / 2, -0.3, c.lid);

    const index = Math.max(0, Math.min(textures.length - 1, Math.round(c.tex)));
    if (index !== shown.current && screen.current) {
      screen.current.map = textures[index];
      screen.current.needsUpdate = true;
      shown.current = index;
    }
  });

  return (
    <group ref={group}>
      {/* Base */}
      <RoundedBox args={[3.3, 0.12, 2.25]} radius={0.05} smoothness={4} position={[0, 0.06, 0]}>
        <meshStandardMaterial {...SHELL} />
      </RoundedBox>
      {/* Keyboard well and trackpad */}
      <mesh position={[0, 0.1205, -0.28]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[2.9, 1.0]} />
        <meshStandardMaterial color="#0c0c0e" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.1205, 0.6]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[1.05, 0.62]} />
        <meshStandardMaterial color="#26262b" metalness={0.5} roughness={0.45} />
      </mesh>
      {/* Lid on its hinge at the back edge */}
      <group ref={lid} position={[0, 0.12, -1.08]}>
        <RoundedBox args={[3.3, 2.15, 0.07]} radius={0.04} smoothness={4} position={[0, 1.075, 0]}>
          <meshStandardMaterial {...SHELL} />
        </RoundedBox>
        <mesh position={[0, 1.1, 0.037]}>
          <planeGeometry args={[3.06, 1.9125]} />
          <meshBasicMaterial ref={screen} toneMapped={false} color="#ffffff" />
        </mesh>
      </group>
    </group>
  );
}
