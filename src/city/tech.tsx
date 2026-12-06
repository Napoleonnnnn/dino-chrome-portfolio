import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { useCity } from './store';
import { holoTextTexture } from './textures';

type V3 = [number, number, number];

/* ───────────── shared materials ───────────── */

export const C = {
  white: '#eef1f4',
  panel: '#dfe4ea',
  graphite: '#1f2530',
  steel: '#9aa4b1',
  ai: '#2ee6ff',
  iot: '#39ff9c',
  skills: '#ff8a2a',
  about: '#ffbe5c',
  contact: '#ff3fa4',
  street: '#7cc4ff',
};

const neonCache = new Map<string, { mat: THREE.MeshStandardMaterial; k: number }>();

/** Shared neon material; brightness is driven globally by <NeonDriver/> (stronger at night). */
export function neonMat(color: string, k = 1) {
  const key = `${color}:${k}`;
  let hit = neonCache.get(key);
  if (!hit) {
    hit = {
      mat: new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 1.6 * k, toneMapped: false }),
      k,
    };
    neonCache.set(key, hit);
  }
  return hit.mat;
}

export function NeonDriver() {
  const level = useRef(1.6);
  useFrame((_, dt) => {
    level.current = THREE.MathUtils.damp(level.current, useCity.getState().night ? 3.4 : 1.6, 3, dt);
    neonCache.forEach(({ mat, k }) => (mat.emissiveIntensity = level.current * k));
  });
  return null;
}

let glassMat: THREE.MeshStandardMaterial | null = null;
/** See-through glass for fronts/vitrines. */
export function clearGlass() {
  glassMat ??= new THREE.MeshStandardMaterial({
    color: '#bfe3f2',
    metalness: 0.2,
    roughness: 0.05,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
  });
  return glassMat;
}

/* ───────────── neon primitives ───────────── */

export function Neon({ p, s, color, r, k = 1 }: { p: V3; s: V3; color: string; r?: V3; k?: number }) {
  return (
    <mesh position={p} rotation={r} material={neonMat(color, k)}>
      <boxGeometry args={s} />
    </mesh>
  );
}

/** Rectangle outline lying flat (XZ), e.g. around a slab edge. */
export function NeonRing({ p, w, d, color, t = 0.035, k = 1 }: { p: V3; w: number; d: number; color: string; t?: number; k?: number }) {
  return (
    <group position={p}>
      <Neon p={[0, 0, d / 2]} s={[w + t, t, t]} color={color} k={k} />
      <Neon p={[0, 0, -d / 2]} s={[w + t, t, t]} color={color} k={k} />
      <Neon p={[w / 2, 0, 0]} s={[t, t, d]} color={color} k={k} />
      <Neon p={[-w / 2, 0, 0]} s={[t, t, d]} color={color} k={k} />
    </group>
  );
}

/** Rectangle outline standing up (XY), e.g. around a door. */
export function NeonFrame({ p, w, h, color, t = 0.035, k = 1 }: { p: V3; w: number; h: number; color: string; t?: number; k?: number }) {
  return (
    <group position={p}>
      <Neon p={[0, h / 2, 0]} s={[w + t, t, t]} color={color} k={k} />
      <Neon p={[0, -h / 2, 0]} s={[w + t, t, t]} color={color} k={k} />
      <Neon p={[w / 2, 0, 0]} s={[t, h, t]} color={color} k={k} />
      <Neon p={[-w / 2, 0, 0]} s={[t, h, t]} color={color} k={k} />
    </group>
  );
}

/** Floating hologram text that bobs gently. Faces +z. */
export function HoloText({
  p,
  text,
  sub,
  color,
  h = 0.5,
  r = 0,
  bob = true,
}: {
  p: V3;
  text: string;
  sub?: string;
  color: string;
  h?: number;
  r?: number;
  bob?: boolean;
}) {
  const tex = useMemo(() => holoTextTexture(text, color, sub), [text, color, sub]);
  const g = useRef<THREE.Group>(null);
  const mat = useRef<THREE.MeshBasicMaterial>(null);
  useFrame((st) => {
    const t = st.clock.elapsedTime;
    if (g.current && bob) g.current.position.y = p[1] + Math.sin(t * 1.4 + p[0]) * 0.04;
    if (mat.current) mat.current.opacity = 0.92 + Math.sin(t * 23 + p[2]) * 0.05 * (Math.sin(t * 0.7) > 0.9 ? 1 : 0.2);
  });
  return (
    <group ref={g} position={p} rotation={[0, r, 0]}>
      <mesh>
        <planeGeometry args={[h * 4, h]} />
        <meshBasicMaterial
          ref={mat}
          map={tex}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
          toneMapped={false}
          color={new THREE.Color(1.6, 1.6, 1.6)}
        />
      </mesh>
    </group>
  );
}

/** Translucent additive material for hologram shapes. */
export function HoloMaterial({ color, opacity = 0.35, wireframe = false }: { color: string; opacity?: number; wireframe?: boolean }) {
  return (
    <meshBasicMaterial
      color={color}
      transparent
      opacity={opacity}
      wireframe={wireframe}
      depthWrite={false}
      blending={THREE.AdditiveBlending}
      side={THREE.DoubleSide}
      toneMapped={false}
    />
  );
}

/* ───────────── street furniture ───────────── */

/** Slim white lamp post with an LED blade. */
export function SleekLamp({ p, r = 0 }: { p: V3; r?: number }) {
  return (
    <group position={p} rotation={[0, r, 0]}>
      <mesh position={[0, 1.2, 0]} castShadow>
        <cylinderGeometry args={[0.035, 0.05, 2.4, 10]} />
        <meshStandardMaterial color={C.white} roughness={0.35} />
      </mesh>
      <mesh position={[0, 2.38, 0.28]} castShadow>
        <boxGeometry args={[0.08, 0.05, 0.62]} />
        <meshStandardMaterial color={C.white} roughness={0.35} />
      </mesh>
      <Neon p={[0, 2.35, 0.32]} s={[0.05, 0.015, 0.5]} color="#e8f6ff" k={1.2} />
      <Neon p={[0, 0.6, 0.036]} s={[0.02, 0.6, 0.01]} color={C.street} k={0.6} />
    </group>
  );
}

export function SleekBench({ p, r = 0, color = C.street }: { p: V3; r?: number; color?: string }) {
  return (
    <group position={p} rotation={[0, r, 0]}>
      <RoundedBox args={[1.1, 0.1, 0.38]} radius={0.04} position={[0, 0.34, 0]} castShadow>
        <meshStandardMaterial color={C.white} roughness={0.4} />
      </RoundedBox>
      <Neon p={[0, 0.28, 0.17]} s={[0.95, 0.015, 0.015]} color={color} k={0.7} />
      {[-0.4, 0.4].map((x) => (
        <mesh key={x} position={[x, 0.15, 0]}>
          <boxGeometry args={[0.08, 0.3, 0.3]} />
          <meshStandardMaterial color={C.graphite} />
        </mesh>
      ))}
    </group>
  );
}

export function Palm({ p, s = 1, lean = 0.15 }: { p: V3; s?: number; lean?: number }) {
  const segs = 7;
  const fronds = 9;
  return (
    <group position={p} scale={s}>
      {Array.from({ length: segs }, (_, i) => {
        const y = 0.3 + i * 0.42;
        const x = Math.pow(i / segs, 1.6) * lean * 3;
        return (
          <mesh key={i} position={[x, y, 0]} rotation={[0, 0, -lean * (i / segs) * 1.2]} castShadow>
            <cylinderGeometry args={[0.075 - i * 0.004, 0.09 - i * 0.004, 0.44, 8]} />
            <meshStandardMaterial color={i % 2 ? '#8a6b4a' : '#7a5c3e'} roughness={0.9} />
          </mesh>
        );
      })}
      <group position={[lean * 3, 0.3 + segs * 0.42, 0]}>
        {Array.from({ length: fronds }, (_, i) => (
          <group key={i} rotation={[0, (i / fronds) * Math.PI * 2, 0]}>
            <group rotation={[0, 0, -0.35 - (i % 3) * 0.15]}>
              <mesh position={[0.55, 0, 0]} rotation={[0.3, 0, 0]} castShadow>
                <boxGeometry args={[1.1, 0.02, 0.26]} />
                <meshStandardMaterial color={i % 2 ? '#4f8f3a' : '#5ea044'} roughness={0.8} />
              </mesh>
              <mesh position={[1.15, -0.2, 0]} rotation={[0.3, 0, -0.5]} castShadow>
                <boxGeometry args={[0.4, 0.02, 0.2]} />
                <meshStandardMaterial color="#5ea044" roughness={0.8} />
              </mesh>
            </group>
          </group>
        ))}
        <mesh position={[0, -0.12, 0]}>
          <sphereGeometry args={[0.13, 8, 8]} />
          <meshStandardMaterial color="#6b5236" />
        </mesh>
      </group>
    </group>
  );
}

/* ───────────── vehicles ───────────── */

/** Autonomous pod car, facing +x. */
export function PodCar({ color, light = C.street }: { color: string; light?: string }) {
  return (
    <group>
      <RoundedBox args={[1.4, 0.4, 0.74]} radius={0.16} position={[0, 0.34, 0]} castShadow>
        <meshStandardMaterial color={color} roughness={0.25} metalness={0.3} />
      </RoundedBox>
      <RoundedBox args={[0.9, 0.34, 0.66]} radius={0.15} position={[-0.05, 0.62, 0]} castShadow>
        <meshStandardMaterial color="#14202c" roughness={0.08} metalness={0.6} />
      </RoundedBox>
      <Neon p={[0.71, 0.36, 0]} s={[0.02, 0.05, 0.6]} color="#eaf6ff" k={1.4} />
      <Neon p={[-0.71, 0.36, 0]} s={[0.02, 0.05, 0.6]} color="#ff2d4a" k={1.2} />
      <Neon p={[0, 0.16, 0.375]} s={[1.1, 0.02, 0.01]} color={light} k={0.8} />
      <Neon p={[0, 0.16, -0.375]} s={[1.1, 0.02, 0.01]} color={light} k={0.8} />
      {[-0.45, 0.45].flatMap((x) =>
        [0.3, -0.3].map((z) => (
          <mesh key={`${x}${z}`} position={[x, 0.15, z]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.15, 0.15, 0.12, 16]} />
            <meshStandardMaterial color="#15171b" />
          </mesh>
        )),
      )}
    </group>
  );
}

/** Driverless shuttle bus, facing +x. */
export function Shuttle() {
  return (
    <group>
      <RoundedBox args={[2.0, 0.95, 0.9]} radius={0.22} position={[0, 0.62, 0]} castShadow>
        <meshStandardMaterial color={C.white} roughness={0.3} />
      </RoundedBox>
      <mesh position={[0, 0.78, 0]}>
        <boxGeometry args={[1.85, 0.36, 0.92]} />
        <meshStandardMaterial color="#14202c" roughness={0.06} metalness={0.6} />
      </mesh>
      <Neon p={[0, 0.5, 0.455]} s={[1.8, 0.03, 0.01]} color={C.ai} />
      <Neon p={[0, 0.5, -0.455]} s={[1.8, 0.03, 0.01]} color={C.ai} />
      <Neon p={[1.01, 0.4, 0]} s={[0.02, 0.05, 0.7]} color="#eaf6ff" k={1.4} />
      {[-0.65, 0.65].flatMap((x) =>
        [0.38, -0.38].map((z) => (
          <mesh key={`${x}${z}`} position={[x, 0.16, z]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.16, 0.16, 0.12, 16]} />
            <meshStandardMaterial color="#15171b" />
          </mesh>
        )),
      )}
    </group>
  );
}

/** Hover car with glowing thrusters, facing +x. */
export function HoverCar({ color }: { color: string }) {
  const g = useRef<THREE.Group>(null);
  useFrame((st) => g.current && (g.current.position.y = Math.sin(st.clock.elapsedTime * 2) * 0.12));
  return (
    <group ref={g}>
      <RoundedBox args={[1.3, 0.28, 0.7]} radius={0.12} castShadow>
        <meshStandardMaterial color={color} roughness={0.2} metalness={0.5} />
      </RoundedBox>
      <mesh position={[-0.05, 0.2, 0]} scale={[1.4, 0.7, 1]}>
        <sphereGeometry args={[0.3, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#14202c" roughness={0.05} metalness={0.7} />
      </mesh>
      {[-0.4, 0.4].flatMap((x) =>
        [0.3, -0.3].map((z) => (
          <mesh key={`${x}${z}`} position={[x, -0.15, z]} rotation={[Math.PI / 2, 0, 0]} material={neonMat(C.ai, 1.3)}>
            <torusGeometry args={[0.1, 0.025, 6, 16]} />
          </mesh>
        )),
      )}
      <Neon p={[-0.66, 0, 0]} s={[0.02, 0.06, 0.5]} color="#ff2d4a" k={1.2} />
    </group>
  );
}
