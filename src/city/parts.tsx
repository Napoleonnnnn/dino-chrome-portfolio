import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { useCity } from "./store";
import {
  glowTexture,
  shutterTexture,
  signTexture,
  stripeTexture,
  type SignStyle,
} from "./textures";

type V3 = [number, number, number];

/* ───────────── basics ───────────── */

export function Box({
  p,
  s,
  color = "#cccccc",
  map,
  r,
  rough = 0.85,
  metal = 0,
  emissive,
  emissiveIntensity = 1,
  shadow = true,
}: {
  p: V3;
  s: V3;
  color?: string;
  map?: THREE.Texture;
  r?: V3;
  rough?: number;
  metal?: number;
  emissive?: string;
  emissiveIntensity?: number;
  shadow?: boolean;
}) {
  return (
    <mesh position={p} rotation={r} castShadow={shadow} receiveShadow>
      <boxGeometry args={s} />
      <meshStandardMaterial
        color={color}
        map={map}
        roughness={rough}
        metalness={metal}
        emissive={emissive}
        emissiveIntensity={emissive ? emissiveIntensity : 0}
      />
    </mesh>
  );
}

/** Glow that fades in at night. */
export function useNightGlow(day = 0, night = 1.6) {
  const mat = useRef<THREE.MeshStandardMaterial>(null);
  useFrame((_, dt) => {
    if (!mat.current) return;
    const target = useCity.getState().night ? night : day;
    mat.current.emissiveIntensity = THREE.MathUtils.damp(
      mat.current.emissiveIntensity,
      target,
      3,
      dt,
    );
  });
  return mat;
}

/* ───────────── facade pieces ───────────── */

/** Window with frame, mullions, sill and a pane that glows warm at night. Faces +z. */
export function Window({
  p,
  w = 0.9,
  h = 1,
  frame = "#7b5236",
  glow = "#ffcf8a",
  lattice = false,
  glass = "#3a4652",
  sill = true,
}: {
  p: V3;
  w?: number;
  h?: number;
  frame?: string;
  glow?: string;
  lattice?: boolean;
  glass?: string;
  sill?: boolean;
}) {
  const mat = useNightGlow(0.05, 2.2);
  const t = 0.06;
  return (
    <group position={p}>
      <mesh position={[0, 0, 0.004]} receiveShadow>
        <planeGeometry args={[w, h]} />
        <meshStandardMaterial
          ref={mat}
          color={glass}
          emissive={glow}
          emissiveIntensity={0.05}
          roughness={0.25}
          metalness={0.3}
        />
      </mesh>
      {/* frame */}
      <Box p={[0, h / 2, 0]} s={[w + t, t, t]} color={frame} />
      <Box p={[0, -h / 2, 0]} s={[w + t, t, t]} color={frame} />
      <Box p={[-w / 2, 0, 0]} s={[t, h, t]} color={frame} />
      <Box p={[w / 2, 0, 0]} s={[t, h, t]} color={frame} />
      <Box p={[0, 0, 0]} s={[t * 0.7, h, t * 0.7]} color={frame} />
      {lattice &&
        [-0.25, 0.25].map((y) => (
          <Box
            key={y}
            p={[0, y * h, 0.01]}
            s={[w, t * 0.6, t * 0.6]}
            color={frame}
          />
        ))}
      {lattice &&
        [-0.25, 0.25].map((x) => (
          <Box
            key={x}
            p={[x * w, 0, 0.01]}
            s={[t * 0.6, h, t * 0.6]}
            color={frame}
          />
        ))}
      {/* sill */}
      {sill && (
        <Box
          p={[0, -h / 2 - 0.05, 0.06]}
          s={[w + 0.16, 0.06, 0.16]}
          color="#e8e2d6"
        />
      )}
    </group>
  );
}

export function Sign({
  p,
  w,
  h,
  text,
  style,
  r,
  depth = 0.08,
  lit = true,
}: {
  p: V3;
  w: number;
  h: number;
  text: string;
  style: SignStyle;
  r?: V3;
  depth?: number;
  lit?: boolean;
}) {
  const tex = useMemo(() => signTexture(text, style), [text, style]);
  const mat = useNightGlow(0, lit ? 0.55 : 0);
  return (
    <group position={p} rotation={r}>
      <Box
        p={[0, 0, -depth / 2]}
        s={[w + 0.06, h + 0.06, depth]}
        color="#2d2a28"
      />
      <mesh position={[0, 0, 0.002]}>
        <planeGeometry args={[w, h]} />
        <meshStandardMaterial
          ref={mat}
          map={tex}
          emissiveMap={tex}
          emissive="#ffffff"
          emissiveIntensity={0}
          roughness={0.6}
        />
      </mesh>
    </group>
  );
}

/** Rolling shutter door, optionally half open showing a lit interior. */
export function Shutter({
  p,
  w,
  h,
  color,
  open = 0.45,
  backdrop = true,
}: {
  p: V3;
  w: number;
  h: number;
  color: string;
  open?: number;
  backdrop?: boolean;
}) {
  const tex = useMemo(() => shutterTexture(color), [color]);
  const inner = useNightGlow(0.25, 1.2);
  const shutterH = h * (1 - open);
  return (
    <group position={p}>
      {/* interior */}
      {backdrop && (
        <mesh position={[0, -h / 2 + (h * open) / 2, 0.004]}>
          <planeGeometry args={[w, h * open]} />
          <meshStandardMaterial
            ref={inner}
            color="#2b241f"
            emissive="#ffb766"
            emissiveIntensity={0.25}
          />
        </mesh>
      )}
      <mesh position={[0, h / 2 - shutterH / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, shutterH, 0.04]} />
        <meshStandardMaterial map={tex} roughness={0.5} metalness={0.4} />
      </mesh>
      {/* housing */}
      <Box
        p={[0, h / 2 + 0.08, 0.04]}
        s={[w + 0.1, 0.18, 0.16]}
        color="#6f7276"
        metal={0.4}
        rough={0.5}
      />
    </group>
  );
}

/** Sloped fabric awning. Faces +z. */
export function Awning({
  p,
  w,
  d = 0.9,
  a,
  b,
}: {
  p: V3;
  w: number;
  d?: number;
  a: string;
  b: string;
}) {
  const tex = useMemo(() => {
    const t = stripeTexture(a, b).clone();
    t.wrapS = THREE.RepeatWrapping;
    t.repeat.set(w / 1.6, 1);
    t.needsUpdate = true;
    return t;
  }, [a, b, w]);
  return (
    <group position={p}>
      <mesh
        rotation={[0.42, 0, 0]}
        position={[0, 0, d / 2]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[w, 0.03, d]} />
        <meshStandardMaterial map={tex} roughness={0.9} />
      </mesh>
      {/* scalloped valance */}
      {Array.from({ length: Math.round(w / 0.25) }, (_, i) => (
        <mesh
          key={i}
          position={[-w / 2 + 0.125 + i * 0.25, -0.43, d * 0.92]}
          rotation={[0, 0, 0]}
          castShadow
        >
          <cylinderGeometry
            args={[0.125, 0.125, 0.02, 12, 1, false, Math.PI / 2, Math.PI]}
          />
          <meshStandardMaterial
            color={i % 2 ? b : a}
            roughness={0.9}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </group>
  );
}

export function Railing({
  p,
  w,
  h = 0.55,
  color = "#3b3f45",
}: {
  p: V3;
  w: number;
  h?: number;
  color?: string;
}) {
  const n = Math.round(w / 0.14);
  return (
    <group position={p}>
      <Box
        p={[0, h, 0]}
        s={[w, 0.05, 0.05]}
        color={color}
        metal={0.5}
        rough={0.4}
      />
      {Array.from({ length: n + 1 }, (_, i) => (
        <Box
          key={i}
          p={[-w / 2 + (i * w) / n, h / 2, 0]}
          s={[0.025, h, 0.025]}
          color={color}
          metal={0.5}
          rough={0.4}
        />
      ))}
    </group>
  );
}

/** Split-type AC outdoor unit — every ruko has a few. */
export function ACUnit({ p, r }: { p: V3; r?: V3 }) {
  const fan = useRef<THREE.Mesh>(null);
  useFrame((_, dt) => fan.current && (fan.current.rotation.z += dt * 8));
  return (
    <group position={p} rotation={r}>
      <Box p={[0, 0, 0]} s={[0.62, 0.42, 0.24]} color="#e9e9e4" rough={0.5} />
      <mesh position={[0.1, 0, 0.125]}>
        <circleGeometry args={[0.15, 20]} />
        <meshStandardMaterial color="#555b60" />
      </mesh>
      <mesh ref={fan} position={[0.1, 0, 0.13]}>
        <boxGeometry args={[0.26, 0.04, 0.01]} />
        <meshStandardMaterial color="#9aa0a6" />
      </mesh>
      <Box p={[0, -0.24, 0.02]} s={[0.5, 0.04, 0.3]} color="#7a7d80" />
    </group>
  );
}

/** Orange water tank on a steel stand — the unofficial crown of Indonesian rooftops. */
export function WaterTank({ p }: { p: V3 }) {
  return (
    <group position={p}>
      {[
        [-0.35, -0.35],
        [0.35, -0.35],
        [-0.35, 0.35],
        [0.35, 0.35],
      ].map(([x, z]) => (
        <Box
          key={`${x}${z}`}
          p={[x, 0.35, z]}
          s={[0.06, 0.7, 0.06]}
          color="#5b5f63"
          metal={0.5}
          rough={0.5}
        />
      ))}
      <Box
        p={[0, 0.72, 0]}
        s={[0.9, 0.06, 0.9]}
        color="#5b5f63"
        metal={0.5}
        rough={0.5}
      />
      <mesh position={[0, 1.25, 0]} castShadow>
        <cylinderGeometry args={[0.5, 0.45, 1, 24]} />
        <meshStandardMaterial color="#f08a24" roughness={0.5} />
      </mesh>
      {[1.0, 1.45].map((y) => (
        <mesh key={y} position={[0, y, 0]}>
          <torusGeometry args={[0.49, 0.025, 6, 24]} />
          <meshStandardMaterial color="#d6721a" />
        </mesh>
      ))}
      <mesh position={[0, 1.8, 0]} castShadow>
        <cylinderGeometry args={[0.2, 0.45, 0.14, 24]} />
        <meshStandardMaterial color="#f08a24" roughness={0.5} />
      </mesh>
    </group>
  );
}

/* ───────────── greenery ───────────── */

export function Bush({
  p,
  s = 1,
  color = "#6fa34a",
}: {
  p: V3;
  s?: number;
  color?: string;
}) {
  const blobs = useMemo(
    () =>
      Array.from({ length: 6 }, (_, i) => ({
        x: Math.cos(i * 1.7) * 0.18,
        y: (i % 3) * 0.08,
        z: Math.sin(i * 2.3) * 0.14,
        r: 0.16 + (i % 2) * 0.05,
      })),
    [],
  );
  return (
    <group position={p} scale={s}>
      {blobs.map((b, i) => (
        <mesh key={i} position={[b.x, b.y + b.r, b.z]} castShadow>
          <icosahedronGeometry args={[b.r, 1]} />
          <meshStandardMaterial
            color={
              i % 2
                ? color
                : new THREE.Color(color).offsetHSL(0.02, 0, 0.07).getStyle()
            }
            roughness={0.9}
            flatShading
          />
        </mesh>
      ))}
    </group>
  );
}

export function Planter({ p, w = 1.2 }: { p: V3; w?: number }) {
  return (
    <group position={p}>
      <RoundedBox
        args={[w, 0.32, 0.4]}
        radius={0.04}
        position={[0, 0.16, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color="#8d8a84" roughness={0.9} />
      </RoundedBox>
      <RoundedBox
        args={[w - 0.04, 0.32, 0.36]}
        radius={0.12}
        position={[0, 0.45, 0]}
        castShadow
      >
        <meshStandardMaterial color="#5f9a3f" roughness={0.95} />
      </RoundedBox>
      {Array.from({ length: Math.round(w / 0.3) }, (_, i) => (
        <mesh
          key={i}
          position={[-w / 2 + 0.15 + i * 0.3, 0.62, (i % 2) * 0.08 - 0.04]}
          castShadow
        >
          <icosahedronGeometry args={[0.13, 0]} />
          <meshStandardMaterial
            color={i % 2 ? "#78b250" : "#69a345"}
            flatShading
          />
        </mesh>
      ))}
    </group>
  );
}

export function PottedPlant({ p, s = 1 }: { p: V3; s?: number }) {
  return (
    <group position={p} scale={s}>
      <mesh position={[0, 0.12, 0]} castShadow>
        <cylinderGeometry args={[0.13, 0.1, 0.24, 12]} />
        <meshStandardMaterial color="#b4633d" roughness={0.9} />
      </mesh>
      <Bush p={[0, 0.18, 0]} s={0.7} color="#5f9e45" />
    </group>
  );
}

export function Tree({ p, s = 1 }: { p: V3; s?: number }) {
  return (
    <group position={p} scale={s}>
      <mesh position={[0, 0.6, 0]} castShadow>
        <cylinderGeometry args={[0.05, 0.08, 1.2, 8]} />
        <meshStandardMaterial color="#6b4a33" />
      </mesh>
      <Bush p={[0, 1.0, 0]} s={1.5} color="#7ab55a" />
      <Bush p={[0.15, 1.35, 0.05]} s={1.1} color="#8cc265" />
      {/* frangipani-ish blossoms */}
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh
          key={i}
          position={[
            Math.cos(i * 1.3) * 0.32,
            1.45 + (i % 2) * 0.2,
            Math.sin(i * 1.3) * 0.32,
          ]}
        >
          <sphereGeometry args={[0.05, 6, 6]} />
          <meshStandardMaterial
            color="#fff4e0"
            emissive="#fff0d0"
            emissiveIntensity={0.2}
          />
        </mesh>
      ))}
    </group>
  );
}

/* ───────────── street furniture ───────────── */

export function Cone({ p }: { p: V3 }) {
  return (
    <group position={p}>
      <Box p={[0, 0.02, 0]} s={[0.26, 0.04, 0.26]} color="#e2561f" />
      <mesh position={[0, 0.2, 0]} castShadow>
        <coneGeometry args={[0.1, 0.34, 14]} />
        <meshStandardMaterial color="#f26a28" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.2, 0]}>
        <cylinderGeometry args={[0.064, 0.074, 0.06, 14]} />
        <meshStandardMaterial color="#f5f5f0" />
      </mesh>
    </group>
  );
}

/** Fake pool of light on the ground: a glowing decal instead of a real (expensive) point light. */
export function LightPool({
  p,
  r = 1.6,
  color = "255,200,120",
  strength = 0.9,
}: {
  p: V3;
  r?: number;
  color?: string;
  strength?: number;
}) {
  const tex = useMemo(() => glowTexture(color), [color]);
  const mat = useRef<THREE.MeshBasicMaterial>(null);
  useFrame((_, dt) => {
    if (!mat.current) return;
    mat.current.opacity = THREE.MathUtils.damp(
      mat.current.opacity,
      useCity.getState().night ? strength : 0,
      3,
      dt,
    );
    mat.current.visible = mat.current.opacity > 0.01;
  });
  return (
    <mesh position={p} rotation={[-Math.PI / 2, 0, 0]} renderOrder={1}>
      <planeGeometry args={[r * 2, r * 2]} />
      <meshBasicMaterial
        ref={mat}
        map={tex}
        transparent
        opacity={0}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}

export function StreetLamp({ p, r = 0 }: { p: V3; r?: number }) {
  const bulb = useNightGlow(0.1, 3);
  return (
    <group position={p} rotation={[0, r, 0]}>
      <mesh position={[0, 1.4, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.06, 2.8, 10]} />
        <meshStandardMaterial color="#2f4a44" metalness={0.5} roughness={0.5} />
      </mesh>
      <Box
        p={[0.3, 2.75, 0]}
        s={[0.6, 0.05, 0.05]}
        color="#2f4a44"
        metal={0.5}
      />
      <mesh position={[0.55, 2.66, 0]}>
        <coneGeometry args={[0.16, 0.16, 12, 1, true]} />
        <meshStandardMaterial color="#2f4a44" side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0.55, 2.6, 0]}>
        <sphereGeometry args={[0.07, 10, 10]} />
        <meshStandardMaterial
          ref={bulb}
          color="#fff3d6"
          emissive="#ffcf7a"
          emissiveIntensity={0.1}
        />
      </mesh>
      <LightPool p={[0.55, 0.03, 0]} />
    </group>
  );
}

export function StringLights({
  from,
  to,
  sag = 0.25,
  color = "#ffd28a",
}: {
  from: V3;
  to: V3;
  sag?: number;
  color?: string;
}) {
  const pts = useMemo(() => {
    const a = new THREE.Vector3(...from);
    const b = new THREE.Vector3(...to);
    const n = Math.max(6, Math.round(a.distanceTo(b) / 0.25));
    return Array.from({ length: n + 1 }, (_, i) => {
      const t = i / n;
      const v = a.clone().lerp(b, t);
      v.y -= Math.sin(Math.PI * t) * sag;
      return v;
    });
  }, [from, to, sag]);
  const curve = useMemo(() => new THREE.CatmullRomCurve3(pts), [pts]);
  // One shared material so every bulb fades in together at night.
  const bulbMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 0.3,
      }),
    [color],
  );
  useFrame((_, dt) => {
    bulbMat.emissiveIntensity = THREE.MathUtils.damp(
      bulbMat.emissiveIntensity,
      useCity.getState().night ? 2.5 : 0.3,
      3,
      dt,
    );
  });
  return (
    <group>
      <mesh>
        <tubeGeometry args={[curve, 32, 0.01, 4, false]} />
        <meshStandardMaterial color="#222" />
      </mesh>
      {pts.slice(1, -1).map((v, i) => (
        <mesh key={i} position={[v.x, v.y - 0.04, v.z]} material={bulbMat}>
          <sphereGeometry args={[0.035, 8, 8]} />
        </mesh>
      ))}
    </group>
  );
}

/** Hanging cable that sags between two points. */
export function Cable({
  from,
  to,
  sag = 0.4,
  r = 0.018,
  color = "#1c1c1f",
}: {
  from: V3;
  to: V3;
  sag?: number;
  r?: number;
  color?: string;
}) {
  const curve = useMemo(() => {
    const a = new THREE.Vector3(...from);
    const b = new THREE.Vector3(...to);
    const mid = a.clone().lerp(b, 0.5);
    mid.y -= sag;
    return new THREE.QuadraticBezierCurve3(a, mid, b);
  }, [from, to, sag]);
  return (
    <mesh castShadow>
      <tubeGeometry args={[curve, 24, r, 5, false]} />
      <meshStandardMaterial color={color} roughness={0.6} />
    </mesh>
  );
}

/** Concrete utility pole with crossarms, insulators and a transformer can. */
export function UtilityPole({
  p,
  h = 6.2,
  transformer = false,
}: {
  p: V3;
  h?: number;
  transformer?: boolean;
}) {
  return (
    <group position={p}>
      <mesh position={[0, h / 2, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.1, h, 10]} />
        <meshStandardMaterial color="#9c9a93" roughness={0.9} />
      </mesh>
      {[h - 0.3, h - 0.9].map((y) => (
        <group key={y}>
          <Box
            p={[0, y, 0]}
            s={[1.2, 0.07, 0.07]}
            color="#55585c"
            metal={0.4}
          />
          {[-0.5, -0.15, 0.15, 0.5].map((x) => (
            <mesh key={x} position={[x, y + 0.07, 0]}>
              <cylinderGeometry args={[0.025, 0.035, 0.08, 8]} />
              <meshStandardMaterial color="#d8d3c4" />
            </mesh>
          ))}
        </group>
      ))}
      {transformer && (
        <group position={[0.22, h - 2, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.17, 0.17, 0.5, 14]} />
            <meshStandardMaterial
              color="#7c8a8e"
              metalness={0.4}
              roughness={0.5}
            />
          </mesh>
          <Box p={[-0.12, 0, 0]} s={[0.1, 0.06, 0.06]} color="#55585c" />
        </group>
      )}
      {/* Stapled flyers, very Indonesian */}
      <Box
        p={[0, 1.6, 0.085]}
        s={[0.12, 0.18, 0.005]}
        color="#f4e04d"
        shadow={false}
      />
      <Box
        p={[0.02, 1.35, 0.085]}
        s={[0.12, 0.16, 0.005]}
        color="#f6f2e8"
        shadow={false}
      />
    </group>
  );
}

export function PostBox({ p }: { p: V3 }) {
  return (
    <group position={p}>
      <mesh position={[0, 0.35, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.04, 0.7, 8]} />
        <meshStandardMaterial color="#3a3a3a" />
      </mesh>
      <RoundedBox
        args={[0.5, 0.62, 0.42]}
        radius={0.06}
        position={[0, 0.95, 0]}
        castShadow
      >
        <meshStandardMaterial color="#e2402f" roughness={0.45} />
      </RoundedBox>
      <mesh position={[0, 1.28, 0]} castShadow>
        <cylinderGeometry args={[0.27, 0.27, 0.42, 16, 1, false, 0, Math.PI]} />
        <meshStandardMaterial color="#e2402f" roughness={0.45} />
      </mesh>
      <Box p={[0, 1.08, 0.215]} s={[0.3, 0.04, 0.01]} color="#1d1d1d" />
      <Box p={[0, 0.86, 0.215]} s={[0.26, 0.14, 0.01]} color="#f4f0e6" />
    </group>
  );
}

export function Bench({ p, r = 0 }: { p: V3; r?: number }) {
  return (
    <group position={p} rotation={[0, r, 0]}>
      {[-0.45, 0.45].map((x) => (
        <Box
          key={x}
          p={[x, 0.2, 0]}
          s={[0.05, 0.4, 0.35]}
          color="#3b3f45"
          metal={0.5}
        />
      ))}
      {[-0.1, 0.05].map((z) => (
        <Box key={z} p={[0, 0.42, z]} s={[1.1, 0.04, 0.12]} color="#a8693f" />
      ))}
      <Box p={[0, 0.62, -0.15]} s={[1.1, 0.12, 0.04]} color="#a8693f" />
    </group>
  );
}

/* ───────────── vehicles ───────────── */

function Wheel({ p }: { p: V3 }) {
  return (
    <mesh position={p} rotation={[Math.PI / 2, 0, 0]} castShadow>
      <cylinderGeometry args={[0.17, 0.17, 0.12, 14]} />
      <meshStandardMaterial color="#1e1e20" roughness={0.8} />
    </mesh>
  );
}

/** Angkot: the little public minibus. Faces +x. */
export function Angkot({ color = "#2f9fd1" }: { color?: string }) {
  const tex = useMemo(
    () => signTexture("07", { bg: "#f7f3e8", fg: "#1d1d1d", font: 150 }),
    [],
  );
  const lamps = useNightGlow(0.2, 3);
  return (
    <group>
      <RoundedBox
        args={[2.2, 0.95, 1.05]}
        radius={0.12}
        position={[0, 0.72, 0]}
        castShadow
      >
        <meshStandardMaterial color={color} roughness={0.35} metalness={0.2} />
      </RoundedBox>
      {/* side stripe */}
      <Box
        p={[0, 0.55, 0.53]}
        s={[2.0, 0.08, 0.01]}
        color="#f2c230"
        shadow={false}
      />
      <Box
        p={[0, 0.55, -0.53]}
        s={[2.0, 0.08, 0.01]}
        color="#f2c230"
        shadow={false}
      />
      {/* windows */}
      {[-0.6, -0.1, 0.4].map((x) => (
        <group key={x}>
          <Box
            p={[x, 0.92, 0.53]}
            s={[0.42, 0.32, 0.01]}
            color="#26323d"
            rough={0.2}
            metal={0.4}
            shadow={false}
          />
          <Box
            p={[x, 0.92, -0.53]}
            s={[0.42, 0.32, 0.01]}
            color="#26323d"
            rough={0.2}
            metal={0.4}
            shadow={false}
          />
        </group>
      ))}
      <Box
        p={[1.1, 0.92, 0]}
        s={[0.01, 0.36, 0.86]}
        color="#26323d"
        rough={0.2}
        metal={0.4}
        shadow={false}
      />
      {/* open sliding door */}
      <Box
        p={[0.82, 0.7, 0.53]}
        s={[0.36, 0.75, 0.01]}
        color="#1b1b1d"
        shadow={false}
      />
      {/* route number */}
      <mesh position={[1.105, 1.08, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[0.4, 0.14]} />
        <meshStandardMaterial map={tex} />
      </mesh>
      {/* roof rack */}
      <Box p={[0, 1.24, 0]} s={[1.6, 0.04, 0.8]} color="#3a3d42" metal={0.5} />
      {/* headlights */}
      {[0.32, -0.32].map((z) => (
        <mesh key={z} position={[1.1, 0.56, z]} rotation={[0, Math.PI / 2, 0]}>
          <circleGeometry args={[0.07, 12]} />
          <meshStandardMaterial
            ref={z > 0 ? lamps : undefined}
            color="#fff7dd"
            emissive="#fff0b0"
            emissiveIntensity={0.2}
          />
        </mesh>
      ))}
      {[-0.65, 0.7].flatMap((x) =>
        [0.45, -0.45].map((z) => <Wheel key={`${x}${z}`} p={[x, 0.2, z]} />),
      )}
    </group>
  );
}

export function Scooter({
  p,
  r = 0,
  color = "#d94a3a",
}: {
  p: V3;
  r?: number;
  color?: string;
}) {
  return (
    <group position={p} rotation={[0, r, 0]}>
      {[-0.32, 0.32].map((x) => (
        <mesh
          key={x}
          position={[x, 0.13, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          castShadow
        >
          <cylinderGeometry args={[0.13, 0.13, 0.07, 14]} />
          <meshStandardMaterial color="#1e1e20" />
        </mesh>
      ))}
      <RoundedBox
        args={[0.55, 0.25, 0.26]}
        radius={0.08}
        position={[-0.12, 0.33, 0]}
        castShadow
      >
        <meshStandardMaterial color={color} roughness={0.4} />
      </RoundedBox>
      <Box p={[-0.16, 0.5, 0]} s={[0.36, 0.07, 0.22]} color="#2a2a2a" />
      <Box p={[0.12, 0.25, 0]} s={[0.22, 0.06, 0.2]} color="#2a2a2a" />
      <Box
        p={[0.3, 0.45, 0]}
        s={[0.05, 0.5, 0.05]}
        r={[0, 0, -0.3]}
        color="#4b4b4b"
      />
      <RoundedBox
        args={[0.14, 0.24, 0.3]}
        radius={0.05}
        position={[0.34, 0.45, 0]}
        castShadow
      >
        <meshStandardMaterial color={color} roughness={0.4} />
      </RoundedBox>
      <Box p={[0.38, 0.72, 0]} s={[0.04, 0.04, 0.46]} color="#2a2a2a" />
    </group>
  );
}

/** Street-food cart (gerobak) with glass case and umbrella. Faces +z. */
export function Gerobak({ p, r = 0 }: { p: V3; r?: number }) {
  const tex = useMemo(
    () =>
      signTexture("KOPI · DEBUG", { bg: "#f7efe0", fg: "#b2412f", font: 90 }),
    [],
  );
  return (
    <group position={p} rotation={[0, r, 0]}>
      <Box p={[0, 0.55, 0]} s={[1.1, 0.5, 0.55]} color="#3f8f6e" />
      <mesh position={[0, 0.55, 0.276]}>
        <planeGeometry args={[1, 0.22]} />
        <meshStandardMaterial map={tex} />
      </mesh>
      {/* glass case */}
      <Box
        p={[0.05, 0.97, 0]}
        s={[0.9, 0.34, 0.45]}
        color="#bfe0e6"
        rough={0.1}
        metal={0.1}
      />
      {[-0.25, 0, 0.25].map((x) => (
        <mesh key={x} position={[x, 0.88, 0]}>
          <cylinderGeometry args={[0.07, 0.07, 0.14, 10]} />
          <meshStandardMaterial
            color={["#e8b04a", "#d4573b", "#f3e2b5"][Math.round(x * 4 + 1)]}
          />
        </mesh>
      ))}
      {/* wheels & handles */}
      <mesh
        position={[-0.35, 0.22, 0.3]}
        rotation={[Math.PI / 2, 0, 0]}
        castShadow
      >
        <cylinderGeometry args={[0.2, 0.2, 0.05, 16]} />
        <meshStandardMaterial color="#2a2a2a" />
      </mesh>
      <mesh
        position={[-0.35, 0.22, -0.3]}
        rotation={[Math.PI / 2, 0, 0]}
        castShadow
      >
        <cylinderGeometry args={[0.2, 0.2, 0.05, 16]} />
        <meshStandardMaterial color="#2a2a2a" />
      </mesh>
      <Box p={[0.6, 0.5, 0.18]} s={[0.4, 0.04, 0.04]} color="#6b4a33" />
      <Box p={[0.6, 0.5, -0.18]} s={[0.4, 0.04, 0.04]} color="#6b4a33" />
      {/* umbrella */}
      <mesh position={[-0.1, 1.6, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 1.3, 6]} />
        <meshStandardMaterial color="#555" />
      </mesh>
      <mesh position={[-0.1, 2.2, 0]} castShadow>
        <coneGeometry args={[0.85, 0.35, 10, 1, true]} />
        <meshStandardMaterial
          color="#e7553c"
          roughness={0.8}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}
