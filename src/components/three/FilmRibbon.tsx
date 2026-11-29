"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";

import { drawFrame, FRAME_H, FRAME_W, type RibbonItem } from "./film-frame";

export type { RibbonItem };

type Props = {
  items: RibbonItem[];
  /** 0..items.length-1, which frame the camera should be at. */
  progress: RefObject<number>;
  pointer: RefObject<{ x: number; y: number }>;
  active: boolean;
  onReady?: () => void;
};

const GAP = 0.5;

/**
 * Scene 06 in WebGL: a long strip of film that winds and twists through
 * space, its frames carrying the journey. The camera flies along it with
 * the scroll, eases into each frame, leans a little with the pointer, and
 * the far end of the strip fades into the dark.
 */
export default function FilmRibbon(props: Props) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      frameloop={props.active ? "always" : "never"}
      camera={{ fov: 32, position: [0, 0, 8], near: 0.1, far: 60 }}
      gl={{ antialias: true, alpha: true }}
      style={{ position: "absolute", inset: 0 }}
    >
      <fog attach="fog" args={["#0a0a0a", 7, 26]} />
      <Ribbon {...props} />
    </Canvas>
  );
}

/** Arc length before the first frame, so the strip enters from off screen. */
const LEAD = 3;

/**
 * Path of the strip: left to right in long, gentle swings toward and away
 * from us (long enough that no frame bends sharply).
 */
function makeCurve(count: number) {
  const needed = LEAD * 2 + count * (FRAME_W + GAP);
  const points: THREE.Vector3[] = [];
  for (let x = -2; x < needed * 1.3; x += 1.4) {
    points.push(
      new THREE.Vector3(
        x,
        Math.sin(x * 0.21) * 0.55,
        Math.sin(x * 0.16) * 2.2 + Math.sin(x * 0.07 + 1) * 1.1,
      ),
    );
  }
  return new THREE.CatmullRomCurve3(points, false, "catmullrom", 0.5);
}

/** A ribbon patch along the curve between u0 and u1, lifted along its normal. */
function patch(
  curve: THREE.CatmullRomCurve3,
  u0: number,
  u1: number,
  half: number,
  lift: number,
  segments: number,
  repeat = 1,
) {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  for (let s = 0; s <= segments; s++) {
    const t = s / segments;
    const { point, up, normal } = frameAt(curve, THREE.MathUtils.lerp(u0, u1, t));
    const base = point.clone().addScaledVector(normal, lift);
    const a = base.clone().addScaledVector(up, half);
    const b = base.clone().addScaledVector(up, -half);
    positions.push(a.x, a.y, a.z, b.x, b.y, b.z);
    uvs.push(t * repeat, 1, t * repeat, 0);
    if (s < segments) {
      const i = s * 2;
      indices.push(i, i + 1, i + 2, i + 1, i + 3, i + 2);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  return geometry;
}

/** Local axes of the strip at a point: along it, up across it (twisted), out of it. */
function frameAt(curve: THREE.CatmullRomCurve3, u: number) {
  const tangent = curve.getTangentAt(u).normalize();
  const twist = Math.sin(u * Math.PI * 2.4) * 0.22;
  const up0 = new THREE.Vector3(0, 1, 0);
  const normal = new THREE.Vector3().crossVectors(tangent, up0).normalize().negate();
  const up = new THREE.Vector3().crossVectors(normal, tangent).normalize();
  up.applyAxisAngle(tangent, twist);
  normal.applyAxisAngle(tangent, twist);
  return { point: curve.getPointAt(u), tangent, up, normal };
}

/** Repeating texture for the film between frames: dark base, perforations. */
function filmTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#08090a";
    ctx.fillRect(0, 0, 128, 256);
    ctx.fillStyle = "#2c3237";
    ctx.beginPath();
    ctx.roundRect(40, 8, 48, 14, 4);
    ctx.roundRect(40, 234, 48, 14, 4);
    ctx.fill();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function Ribbon({ items, progress, pointer, onReady }: Props) {
  const { camera, size } = useThree();
  const curve = useMemo(() => makeCurve(items.length), [items.length]);
  const [textures, setTextures] = useState<THREE.Texture[] | null>(null);
  const look = useRef(new THREE.Vector3());
  const current = useRef(0);

  // Frames are spaced by arc length: u of the centre, start and end of frame i.
  const length = useMemo(() => curve.getLength(), [curve]);
  const uOf = useMemo(
    () => (i: number, edge = 0) =>
      (LEAD + i * (FRAME_W + GAP) + FRAME_W / 2 + (edge * FRAME_W) / 2) / length,
    [length],
  );

  useEffect(() => {
    let cancelled = false;
    Promise.all(items.map(drawFrame)).then((canvases) => {
      if (cancelled) return;
      setTextures(
        canvases.map((c) => {
          const t = new THREE.CanvasTexture(c);
          t.colorSpace = THREE.SRGBColorSpace;
          t.anisotropy = 8;
          return t;
        }),
      );
      onReady?.();
    });
    return () => {
      cancelled = true;
    };
  }, [items, onReady]);

  // The continuous strip of film, and each frame as a patch of the same
  // strip, so the frames bend with it instead of cutting through it.
  const strip = useMemo(() => {
    const end = Math.min(1, uOf(items.length - 1, 1) + (LEAD * 1.5) / length);
    return patch(curve, 0, end, (FRAME_H + 0.3) / 2, -0.01, 500, (end * length) / 0.55);
  }, [curve, uOf, items.length, length]);
  const stripTexture = useMemo(() => filmTexture(), []);

  const frames = useMemo(
    () => items.map((_, i) => patch(curve, uOf(i, -1), uOf(i, 1), FRAME_H / 2, 0.02, 40)),
    [items, curve, uOf],
  );

  useFrame((state, delta) => {
    const target = progress.current ?? 0;
    current.current += (target - current.current) * (1 - Math.exp(-delta * 4));
    const f = THREE.MathUtils.clamp(current.current, 0, items.length - 1);
    const u = THREE.MathUtils.lerp(uOf(Math.floor(f)), uOf(Math.ceil(f)), f - Math.floor(f));
    const { point, normal, up } = frameAt(curve, u);

    // Far enough that a frame fills about 70% of the height (or the width
    // on narrow screens), seen a little from the side.
    const aspect = size.width / size.height;
    const fov = THREE.MathUtils.degToRad((camera as THREE.PerspectiveCamera).fov);
    const fitH = FRAME_H / 0.62 / (2 * Math.tan(fov / 2));
    // Phones: the frame takes most of the width, so the strip fills the scene.
    const fitW = FRAME_W / (aspect < 0.8 ? 0.9 : 0.7) / aspect / (2 * Math.tan(fov / 2));
    const distance = Math.max(fitH, fitW);
    const p = pointer.current ?? { x: 0, y: 0 };
    const breathe = Math.sin(state.clock.elapsedTime * 0.5) * 0.08;

    const eye = point
      .clone()
      .addScaledVector(normal, distance)
      .addScaledVector(up, 0.15 + p.y * -0.35 + breathe)
      .add(new THREE.Vector3(-0.9 + p.x * 0.7, 0, 0));
    // Aim a little above the frame so it sits below the scene title.
    const aim = point.clone().addScaledVector(up, FRAME_H * 0.14);
    camera.position.lerp(eye.addScaledVector(up, FRAME_H * 0.14), 1 - Math.exp(-delta * 6));
    look.current.lerp(aim, 1 - Math.exp(-delta * 6));
    camera.up.copy(up);
    camera.lookAt(look.current);
  });

  if (!textures) return null;

  return (
    <group>
      <mesh geometry={strip}>
        <meshBasicMaterial map={stripTexture} side={THREE.DoubleSide} />
      </mesh>
      {frames.map((geometry, i) => (
        <mesh key={i} geometry={geometry}>
          <meshBasicMaterial map={textures[i]} side={THREE.DoubleSide} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}
