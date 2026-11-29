"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";

import {
  drawFrame,
  FRAME_H,
  FRAME_W,
  PICTURE,
  type RibbonItem,
} from "./film-frame";

type Props = {
  items: RibbonItem[];
  /** 0..items.length-1, which frame the camera should be at. */
  progress: RefObject<number>;
  pointer: RefObject<{ x: number; y: number }>;
  active: boolean;
  onReady?: () => void;
};

/** Distance between two frames down the tunnel, and its size. */
const SPACING = 7;
const RADIUS = 2.9;
/** Tunnel behind the first frame and past the last one. */
const START = 14;
const TAIL = 36;

/**
 * Scene 06, second take: a tunnel lined with film. The walls are strips of
 * the same frames in miniature, light rings pass overhead, dust drifts in
 * the beam and a projector light burns at the far end. Each frame of the
 * journey hangs across the tunnel; when the scroll moves on, it opens like
 * a pair of cinema doors and the camera flies through to the next.
 */
export default function FilmTunnel(props: Props) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      frameloop={props.active ? "always" : "never"}
      camera={{ fov: BASE_FOV, position: [0, 0, 6], near: 0.1, far: 120 }}
      gl={{ antialias: true, alpha: true }}
      style={{ position: "absolute", inset: 0 }}
    >
      <fog attach="fog" args={["#0a0a0a", 5, 34]} />
      <Tunnel {...props} />
    </Canvas>
  );
}

/** The wall: one strip of film carrying every frame's picture in miniature. */
function wallTexture(frames: HTMLCanvasElement[], tint: string) {
  const W = 256;
  const CELL = 150;
  const GAP = 18;
  const H = frames.length * (CELL + GAP);
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#060708";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#2a3035";
    for (let y = 6; y < H; y += 28) {
      ctx.beginPath();
      ctx.roundRect(8, y, 14, 16, 3);
      ctx.roundRect(W - 22, y, 14, 16, 3);
      ctx.fill();
    }
    frames.forEach((frame, i) => {
      const y = i * (CELL + GAP) + GAP / 2;
      ctx.drawImage(
        frame,
        PICTURE.x,
        PICTURE.y,
        PICTURE.w,
        PICTURE.h,
        30,
        y,
        W - 60,
        CELL,
      );
    });
    // Grey the pictures and wash them in one colour, so the walls stay
    // behind the frame in front.
    ctx.globalCompositeOperation = "saturation";
    ctx.fillStyle = "hsl(0 0% 50%)";
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = "multiply";
    ctx.fillStyle = tint;
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = "source-over";
    // A dark seam between neighbouring strips.
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, 3, H);
    ctx.fillRect(W - 3, 0, 3, H);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return { texture, aspect: H / W };
}

type Helix = {
  radius: number;
  width: number;
  /** Starting angle, and radians turned per unit travelled down the tunnel. */
  phase: number;
  twist: number;
  /** How far the radius swells in and out along the way. */
  wobble: number;
  /** Arc length of one texture repeat, and a shift of the texture along it. */
  period: number;
  shift?: number;
};

/**
 * A strip that winds down the tunnel as a long helix, lying on the wall
 * (its width runs across the direction of travel), with a radius that
 * swells and narrows so the wall never reads as a straight tube.
 */
function helixStrip(h: Helix, z0: number, z1: number, segments: number) {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const point = new THREE.Vector3();
  const prev = new THREE.Vector3();
  const radial = new THREE.Vector3();
  const tangent = new THREE.Vector3();
  const side = new THREE.Vector3();
  let dist = 0;
  for (let i = 0; i <= segments; i++) {
    const z = THREE.MathUtils.lerp(z0, z1, i / segments);
    const angle = h.phase + z * h.twist;
    const r = h.radius + h.wobble * Math.sin(z * 0.21 + h.phase * 2);
    radial.set(Math.cos(angle), Math.sin(angle), 0);
    point.copy(radial).multiplyScalar(r).setZ(z);
    tangent
      .set(-Math.sin(angle) * r * h.twist, Math.cos(angle) * r * h.twist, 1)
      .normalize();
    side.crossVectors(tangent, radial).normalize();
    if (i > 0) dist += point.distanceTo(prev);
    prev.copy(point);
    const v = dist / h.period + (h.shift ?? 0);
    positions.push(
      point.x + side.x * (h.width / 2),
      point.y + side.y * (h.width / 2),
      z,
      point.x - side.x * (h.width / 2),
      point.y - side.y * (h.width / 2),
      z,
    );
    uvs.push(1, v, 0, v);
    if (i < segments) {
      const k = i * 2;
      indices.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3),
  );
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  return geometry;
}

/** A streak of light that fades in and out along a thin strip. */
function streakTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 4;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const g = ctx.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, "rgba(255,255,255,0)");
    g.addColorStop(0.55, "rgba(255,255,255,0)");
    g.addColorStop(0.9, "rgba(255,255,255,0.9)");
    g.addColorStop(0.93, "rgba(255,255,255,1)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 4, 512);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

/** The projector light at the far end: a soft cream core with a red halo. */
function glowTexture() {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const g = ctx.createRadialGradient(
      size / 2,
      size / 2,
      0,
      size / 2,
      size / 2,
      size / 2,
    );
    g.addColorStop(0, "rgba(255,246,236,1)");
    g.addColorStop(0.12, "rgba(255,220,205,0.9)");
    g.addColorStop(0.32, "rgba(225,29,46,0.45)");
    g.addColorStop(0.7, "rgba(120,10,20,0.12)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** Half of a frame: a plane showing the left or right half of the texture. */
function halfGeometry(side: -1 | 1) {
  const geometry = new THREE.PlaneGeometry(FRAME_W / 2, FRAME_H);
  const uv = geometry.getAttribute("uv") as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) {
    uv.setX(i, uv.getX(i) * 0.5 + (side === 1 ? 0.5 : 0));
  }
  // Hinge on the outer edge, so the half swings open from there.
  geometry.translate((-side * FRAME_W) / 4, 0, 0);
  return geometry;
}

/** Small seeded random, so the dust lands in the same place on every render. */
function seeded(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const smooth = (a: number, b: number, x: number) => {
  const t = THREE.MathUtils.clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

/**
 * The tunnel's path: it snakes left and right and rises and falls, so the
 * walls swing around the camera. Shared by the shader (walls, streaks,
 * dust) and the code that places the frames and the camera.
 */
const BEND = { ax: 1.8, kx: 0.09, ax2: 0.5, kx2: 0.21, ay: 0.9, ky: 0.07 };
const f4 = (v: number) => v.toFixed(4);
const bendGlsl = `vec2 tunnelBend(float z) {
  return vec2(${f4(BEND.ax)} * sin(z * ${f4(BEND.kx)}) + ${f4(BEND.ax2)} * sin(z * ${f4(BEND.kx2)} + 1.0),
              ${f4(BEND.ay)} * sin(z * ${f4(BEND.ky)} + 2.0));
}`;
function bendAt(z: number, out = new THREE.Vector2()) {
  return out.set(
    BEND.ax * Math.sin(z * BEND.kx) + BEND.ax2 * Math.sin(z * BEND.kx2 + 1),
    BEND.ay * Math.sin(z * BEND.ky + 2),
  );
}

/** Bends a material's geometry along the path, after its own rotation. */
function bendShader(shader: { vertexShader: string }) {
  shader.vertexShader = `${bendGlsl}\n${shader.vertexShader}`.replace(
    "#include <project_vertex>",
    `vec4 bentWorld = modelMatrix * vec4(transformed, 1.0);
    bentWorld.xy += tunnelBend(bentWorld.z);
    vec4 mvPosition = viewMatrix * bentWorld;
    gl_Position = projectionMatrix * mvPosition;`,
  );
}

const BASE_FOV = 50;

function Tunnel({ items, progress, pointer, onReady }: Props) {
  const size = useThree((state) => state.size);
  const n = items.length;
  const [textures, setTextures] = useState<THREE.Texture[] | null>(null);
  const [walls, setWalls] = useState<
    { texture: THREE.Texture; aspect: number }[] | null
  >(null);
  const current = useRef(0);
  const inner = useRef<THREE.Group>(null);
  const outer = useRef<THREE.Group>(null);
  const streakMaterial = useRef<THREE.MeshBasicMaterial>(null);
  const doors = useRef<(THREE.Group | null)[]>([]);
  const bendA = useMemo(() => new THREE.Vector2(), []);
  const bendB = useMemo(() => new THREE.Vector2(), []);

  const length = START + (n - 1) * SPACING + TAIL;
  const end = -(n - 1) * SPACING - TAIL * 0.85;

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
      setWalls([
        wallTexture(canvases, "#6f8291"),
        wallTexture(canvases, "#8a3a42"),
      ]);
      onReady?.();
    });
    return () => {
      cancelled = true;
    };
  }, [items, onReady]);

  const glow = useMemo(() => glowTexture(), []);
  // One material per frame, shared by its two halves so they fade together.
  const doorMaterials = useMemo(
    () =>
      (textures ?? []).map(
        (map) =>
          new THREE.MeshBasicMaterial({
            map,
            transparent: true,
            toneMapped: false,
            side: THREE.DoubleSide,
          }),
      ),
    [textures],
  );
  const halves = useMemo(
    () => [halfGeometry(-1), halfGeometry(1)] as const,
    [],
  );

  // Two layers of film winding in opposite directions, with dark gaps
  // between the strips, and thin streaks of light racing along inside.
  const layers = useMemo(() => {
    if (!walls) return null;
    const make = (
      count: number,
      base: Omit<Helix, "phase" | "period">,
      aspect: number,
    ) =>
      Array.from({ length: count }, (_, i) =>
        helixStrip(
          {
            ...base,
            phase: (i / count) * Math.PI * 2,
            period: base.width * aspect,
          },
          START,
          end - 6,
          420,
        ),
      );
    return {
      inner: make(
        4,
        { radius: 2.75, width: 1.8, twist: 0.12, wobble: 0.3 },
        walls[0].aspect,
      ),
      outer: make(
        6,
        { radius: 3.7, width: 2.0, twist: -0.085, wobble: 0.45 },
        walls[1].aspect,
      ),
    };
  }, [walls, end]);

  const streak = useMemo(() => streakTexture(), []);
  const streaks = useMemo(() => {
    const random = seeded(3);
    return Array.from({ length: 12 }, (_, i) => ({
      red: i % 3 !== 2,
      geometry: helixStrip(
        {
          radius: 2.2 + random() * 0.9,
          width: 0.02 + random() * 0.02,
          phase: random() * Math.PI * 2,
          twist: (random() > 0.5 ? 1 : -1) * (0.05 + random() * 0.08),
          wobble: 0.2,
          period: 9 + random() * 8,
          shift: random(),
        },
        START,
        end - 6,
        300,
      ),
    }));
  }, [end]);

  // Dust in the projector beam.
  const dust = useMemo(() => {
    const count = 900;
    const positions = new Float32Array(count * 3);
    const random = seeded(7);
    for (let i = 0; i < count; i++) {
      const r = Math.sqrt(random()) * (RADIUS - 0.2);
      const a = random() * Math.PI * 2;
      positions[i * 3] = Math.cos(a) * r;
      positions[i * 3 + 1] = Math.sin(a) * r;
      positions[i * 3 + 2] = START - random() * (length - 4);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(positions, 3),
    );
    return geometry;
  }, [length]);

  useFrame((state, delta) => {
    const camera = state.camera as THREE.PerspectiveCamera;
    const target = progress.current ?? 0;
    const velocity = target - current.current;
    current.current += velocity * (1 - Math.exp(-delta * 3.5));
    const f = THREE.MathUtils.clamp(current.current, 0, n - 1);

    // Far enough that a frame fills about two thirds of the height (or
    // most of the width on narrow screens).
    const aspect = size.width / size.height;
    const fov = THREE.MathUtils.degToRad(BASE_FOV);
    const fitH = FRAME_H / 0.7 / (2 * Math.tan(fov / 2));
    const fitW = FRAME_W / 0.8 / aspect / (2 * Math.tan(fov / 2));
    const distance = Math.max(fitH, fitW);
    const p = pointer.current ?? { x: 0, y: 0 };
    const t = state.clock.elapsedTime;
    // Sit a little high, so the frame clears the scene title above it.
    const lift = FRAME_H * 0.1;
    const speed = Math.min(Math.abs(velocity), 1.5);

    // Ride the path: the camera follows the bends, looking down the tunnel.
    const z = -f * SPACING + distance;
    const at = bendAt(z, bendA);
    const ahead = bendAt(z - distance, bendB);
    const ease = 1 - Math.exp(-delta * 6);
    camera.position.x += (at.x + p.x * 0.35 - camera.position.x) * ease;
    camera.position.y +=
      (at.y +
        lift -
        p.y * 0.25 +
        Math.sin(t * 0.6) * 0.06 -
        camera.position.y) *
      ease;
    camera.position.z += (z - camera.position.z) * ease;
    // Roll through each move between frames and bank into the bends.
    const roll =
      Math.sin((f % 1) * Math.PI) * 0.32 * (Math.floor(f) % 2 ? -1 : 1) +
      THREE.MathUtils.clamp(velocity * 0.25, -0.3, 0.3) +
      (ahead.x - at.x) * -0.06;
    camera.up.set(Math.sin(roll), Math.cos(roll), 0);
    camera.lookAt(ahead.x + p.x * 0.1, ahead.y + lift, z - distance);
    // Widen the lens with speed, like a jump to warp.
    camera.fov +=
      (BASE_FOV + speed * 16 - camera.fov) * (1 - Math.exp(-delta * 5));
    camera.updateProjectionMatrix();

    // The two layers spin against each other, faster as we travel, and the
    // light streaks race toward the camera.
    if (inner.current) inner.current.rotation.z = f * 0.7 + t * 0.12;
    if (outer.current) outer.current.rotation.z = -(f * 0.45 + t * 0.08);
    const map = streakMaterial.current?.map;
    if (map) map.offset.y += delta * (0.2 + speed * 1.6);

    // Each frame floats on the path, turns a little toward the pointer, and
    // opens like a pair of doors once we move past it.
    doors.current.forEach((door, i) => {
      if (!door) return;
      const zi = -i * SPACING;
      const here = bendAt(zi, bendA);
      const eye = bendAt(zi + distance, bendB);
      door.position.set(here.x, here.y + Math.sin(t * 0.9 + i) * 0.07, zi);
      door.lookAt(eye.x, eye.y + lift * 0.5, zi + distance);
      const rel = f - i;
      const near = 1 - Math.min(1, Math.abs(rel));
      door.rotateY(Math.sin(t * 0.7 + i) * 0.07 + p.x * 0.2 * near);
      door.rotateX(Math.cos(t * 0.55 + i) * 0.05 + p.y * 0.12 * near);
      door.rotateZ(Math.sin(t * 0.4 + i * 2) * 0.03);
      const open = smooth(0.02, 0.62, rel);
      const [left, right] = door.children;
      left.rotation.y = open * 1.45;
      right.rotation.y = -open * 1.45;
      const material = doorMaterials[i];
      if (material) material.opacity = 1 - smooth(0.4, 0.75, rel);
      door.visible = rel < 0.9;
    });
  });

  if (!textures || !walls || !layers) return null;

  return (
    <group>
      <group ref={inner}>
        {layers.inner.map((geometry, i) => (
          <mesh key={i} geometry={geometry} frustumCulled={false}>
            <meshBasicMaterial
              map={walls[0].texture}
              color="#c4ccd1"
              side={THREE.DoubleSide}
              onBeforeCompile={bendShader}
            />
          </mesh>
        ))}
      </group>
      <group ref={outer}>
        {layers.outer.map((geometry, i) => (
          <mesh key={i} geometry={geometry} frustumCulled={false}>
            <meshBasicMaterial
              map={walls[1].texture}
              color="#8d8f92"
              side={THREE.DoubleSide}
              onBeforeCompile={bendShader}
            />
          </mesh>
        ))}
      </group>
      <group>
        {streaks.map(({ red, geometry }, i) => (
          <mesh key={i} geometry={geometry} frustumCulled={false}>
            <meshBasicMaterial
              onBeforeCompile={bendShader}
              ref={i === 0 ? streakMaterial : undefined}
              map={streak}
              color={red ? "#ff3346" : "#c9d5de"}
              transparent
              opacity={0.7}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
              side={THREE.DoubleSide}
              toneMapped={false}
            />
          </mesh>
        ))}
        <points geometry={dust} frustumCulled={false}>
          <pointsMaterial
            onBeforeCompile={bendShader}
            size={0.03}
            color="#f5f1ea"
            transparent
            opacity={0.55}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </points>
      </group>

      {textures.map((_, i) => (
        <group
          key={i}
          position={[0, 0, -i * SPACING]}
          ref={(el) => {
            doors.current[i] = el;
          }}
        >
          {halves.map((geometry, h) => (
            <mesh
              key={h}
              geometry={geometry}
              material={doorMaterials[i]}
              position={[h === 0 ? -FRAME_W / 2 : FRAME_W / 2, 0, 0]}
            />
          ))}
        </group>
      ))}

      <mesh position={[bendAt(end).x, bendAt(end).y, end]} scale={RADIUS * 3.4}>
        <planeGeometry />
        <meshBasicMaterial
          map={glow}
          transparent
          fog={false}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}
