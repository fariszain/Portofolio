"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";

type Props = {
  /** Pointer in 0..1 over the block, and whether it is over it. */
  pointer: RefObject<{ x: number; y: number; over: boolean }>;
  active: boolean;
};

/**
 * A red velvet stage curtain behind the closing line. It hangs still and
 * moves only with the pointer: the pleats near it are carried along as it
 * moves and settle back, the cloth dents under it, and a spotlight follows
 * it and makes the velvet glint. One plane and a small shader.
 */
export default function CurtainStage({ pointer, active }: Props) {
  return (
    <Canvas
      dpr={[1, 2]}
      frameloop={active ? "always" : "never"}
      camera={{ fov: 35, position: [0, 0, 6] }}
      gl={{ antialias: true, alpha: false }}
      style={{ position: "absolute", inset: 0 }}
    >
      <Cloth pointer={pointer} />
    </Canvas>
  );
}

// Shared by both stages: the shape of the cloth at a point of the plane.
const foldsGlsl = /* glsl */ `
  uniform vec2 uMouse;
  uniform float uPush;
  uniform vec2 uSize;
  uniform vec2 uLight;
  uniform float uDrag;

  float folds(vec2 p) {
    // 0 at the rail, 1 at the hem: the cloth is held at the top and hangs
    // freer toward the bottom.
    float down = clamp(0.5 - p.y / uSize.y, 0.0, 1.0);
    float free = 0.35 + 0.65 * down;

    // The pointer brushes the cloth: pleats near it are carried along in
    // the direction it moves, then settle back.
    vec2 uv0 = (p / uSize) + 0.5;
    vec2 aspect0 = vec2(uSize.x / uSize.y, 1.0);
    float near = exp(-pow(distance(uv0 * aspect0, uMouse * aspect0) * 3.2, 2.0));
    float brush = uDrag * near;

    // Uneven pleats: the x axis is warped, so some pleats are wide and some
    // narrow, and they lean a little as they fall.
    float x = p.x + sin(p.x * 0.43 + 1.7) * 0.55 + sin(p.x * 1.1) * 0.18 + p.y * 0.06 * sin(p.x * 0.6);
    x += brush * free;
    float pleat = abs(sin(x * 3.1));
    float f = (pow(pleat, 0.7) - 0.6) * (0.2 + 0.08 * sin(p.x * 0.8 + 0.6)) + sin(x * 7.4) * 0.025;

    // The pointer pushes the cloth back, with a soft ring around it.
    vec2 uv = (p / uSize) + 0.5;
    vec2 aspect = vec2(uSize.x / uSize.y, 1.0);
    float d = distance(uv * aspect, uMouse * aspect);
    float push = exp(-d * d * 14.0) * 0.5 * uPush;
    return f * (0.8 + 0.2 * down) - push;
  }
`;

const vertex = /* glsl */ `
  ${foldsGlsl}
  varying vec2 vUv;
  varying vec2 vPlane;

  void main() {
    vUv = uv;
    vPlane = position.xy;
    vec3 p = position;
    p.z += folds(p.xy);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

// The normal is worked out per pixel, not per vertex, so the creases stay
// sharp instead of being smoothed across the mesh.
const fragment = /* glsl */ `
  ${foldsGlsl}
  varying vec2 vUv;
  varying vec2 vPlane;

  void main() {
    float vDepth = folds(vPlane);
    float e = 0.004;
    float zx = folds(vPlane + vec2(e, 0.0));
    float zy = folds(vPlane + vec2(0.0, e));
    vec3 vNormal = normalize(vec3(-(zx - vDepth) / e, -(zy - vDepth) / e, 1.0));
    // A stage spotlight in front of the cloth: it follows the pointer, and
    // sweeps slowly across on its own when the pointer is away.
    vec3 lamp = vec3((uLight - 0.5) * uSize, 2.6);
    vec3 surface = vec3(vPlane, vDepth);
    vec3 toLamp = normalize(lamp - surface);
    float diff = clamp(dot(vNormal, toLamp), 0.0, 1.0);
    float pool = exp(-pow(distance(vPlane, lamp.xy) / (uSize.y * 0.55), 2.0));
    // Velvet: a soft sheen at grazing angles and a tight glint on the ridges.
    float sheen = pow(1.0 - clamp(vNormal.z, 0.0, 1.0), 2.0);
    vec3 halfway = normalize(toLamp + vec3(0.0, 0.0, 1.0));
    float glint = pow(clamp(dot(vNormal, halfway), 0.0, 1.0), 40.0);
    vec3 deep = vec3(0.22, 0.01, 0.04);
    vec3 red = vec3(0.92, 0.11, 0.18);
    vec3 col = mix(deep, red, smoothstep(0.15, 0.95, diff) * (0.55 + 0.6 * pool));
    col += vec3(1.0, 0.35, 0.4) * sheen * 0.25;
    col += vec3(1.0, 0.55, 0.55) * glint * 0.35 * pool;
    // The creases fall into shadow.
    col *= 0.62 + smoothstep(-0.2, 0.12, vDepth) * 0.48;
    // A little darker toward the floor.
    col *= mix(0.72, 1.05, smoothstep(0.0, 0.8, vUv.y));
    gl_FragColor = vec4(col, 1.0);
  }
`;

function Cloth({ pointer }: { pointer: Props["pointer"] }) {
  const { viewport } = useThree();
  const material = useRef<THREE.ShaderMaterial>(null);
  const last = useRef(0.5);
  const width = viewport.width * 1.15;
  const height = viewport.height * 1.15;
  const uniforms = useMemo(
    () => ({
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uPush: { value: 0 },
      uSize: { value: new THREE.Vector2(1, 1) },
      uLight: { value: new THREE.Vector2(0.5, 0.7) },
      uDrag: { value: 0 },
    }),
    [],
  );

  useFrame((_, delta) => {
    const m = material.current;
    const p = pointer.current;
    if (!m || !p) return;
    const k = 1 - Math.exp(-delta * 4);
    m.uniforms.uSize.value.set(width, height);
    m.uniforms.uMouse.value.x += (p.x - m.uniforms.uMouse.value.x) * k;
    m.uniforms.uMouse.value.y += (1 - p.y - m.uniforms.uMouse.value.y) * k;
    m.uniforms.uPush.value += ((p.over ? 1 : 0) - m.uniforms.uPush.value) * k;
    // The spotlight follows the pointer; without it, it rests above centre.
    const lx = p.over ? p.x : 0.5;
    const ly = p.over ? 1 - p.y : 0.7;
    const kl = 1 - Math.exp(-delta * 3);
    m.uniforms.uLight.value.x += (lx - m.uniforms.uLight.value.x) * kl;
    m.uniforms.uLight.value.y += (ly - m.uniforms.uLight.value.y) * kl;
    // How far the pointer moved sideways since the last frame drags the
    // pleats under it; the drag eases back to rest.
    const dx = p.over ? p.x - last.current : 0;
    last.current = p.x;
    const drag = m.uniforms.uDrag;
    drag.value = THREE.MathUtils.clamp(drag.value + dx * 6, -0.9, 0.9);
    drag.value *= Math.exp(-delta * 2.2);
  });

  return (
    <mesh>
      <planeGeometry args={[width, height, 420, 90]} />
      <shaderMaterial ref={material} vertexShader={vertex} fragmentShader={fragment} uniforms={uniforms} />
    </mesh>
  );
}
