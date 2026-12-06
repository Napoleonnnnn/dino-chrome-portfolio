import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { useCity } from './store';
import {
  ACUnit,
  Awning,
  Bench,
  Box,
  Bush,
  Gerobak,
  LightPool,
  PostBox,
  PottedPlant,
  Railing,
  Scooter,
  Shutter,
  Sign,
  StringLights,
  Tree,
  WaterTank,
  Window,
  useNightGlow,
} from './parts';
import { acehOrnamentTexture, tileTexture, visionBillboardTexture, wallTexture, woodTexture } from './textures';
import { Neon, Palm } from './tech';
import { LOW_END } from './quality';

type V3 = [number, number, number];
export const SIDEWALK = 0.15;

const useLang = () => useCity((s) => s.lang);

function repeatTex(base: THREE.Texture, x: number, y: number) {
  const t = base.clone();
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(x, y);
  t.needsUpdate = true;
  return t;
}

/** Light that only exists at night. On low-end devices it becomes a cheap glow decal on the floor. */
function NightLight(props: { p: V3; color?: string; power?: number; distance?: number }) {
  if (LOW_END) return <LightPool p={[props.p[0], 0.05, props.p[2]]} r={1.8} strength={0.6} />;
  return <RealNightLight {...props} />;
}

function RealNightLight({ p, color = '#ffb45e', power = 6, distance = 6 }: { p: V3; color?: string; power?: number; distance?: number }) {
  const l = useRef<THREE.PointLight>(null);
  useFrame((_, dt) => {
    if (!l.current) return;
    l.current.intensity = THREE.MathUtils.damp(l.current.intensity, useCity.getState().night ? power : 0, 4, dt);
  });
  return <pointLight ref={l} position={p} color={color} intensity={0} distance={distance} decay={2} />;
}

export function Grass({ p, s, color = '#8fbf5f' }: { p: V3; s: [number, number]; color?: string }) {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={p} receiveShadow>
      <planeGeometry args={s} />
      <meshStandardMaterial color={color} roughness={1} />
    </mesh>
  );
}

/** Triangular gable prism with a thick white frame on its front (+z) face. */
function Gable({
  p,
  w,
  h,
  d,
  color = '#4b5059',
  frame = '#f7f8f6',
  louvres = true,
  face,
}: {
  p: V3;
  w: number;
  h: number;
  d: number;
  color?: string;
  frame?: string | null;
  louvres?: boolean;
  face?: THREE.Texture;
}) {
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-w / 2, 0);
    s.lineTo(0, h);
    s.lineTo(w / 2, 0);
    s.lineTo(-w / 2, 0);
    const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false });
    g.translate(0, 0, -d / 2);
    return g;
  }, [w, h, d]);
  const faceGeo = useMemo(() => {
    const s = new THREE.Shape();
    const k = 0.86;
    s.moveTo((-w / 2) * k, 0.05);
    s.lineTo(0, h * k);
    s.lineTo((w / 2) * k, 0.05);
    s.lineTo((-w / 2) * k, 0.05);
    const g = new THREE.ShapeGeometry(s);
    // planar UVs so a texture spans the triangle
    const pos = g.attributes.position;
    const uv = new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i++) {
      uv[i * 2] = pos.getX(i) / w + 0.5;
      uv[i * 2 + 1] = pos.getY(i) / h;
    }
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    return g;
  }, [w, h]);
  const slope = Math.atan2(h, w / 2);
  const rafter = Math.hypot(w / 2, h) + 0.2;
  const ft = Math.min(0.22, w * 0.05);
  return (
    <group position={p}>
      <mesh geometry={geo} castShadow receiveShadow>
        <meshStandardMaterial color={color} roughness={0.8} />
      </mesh>
      {face && (
        <mesh geometry={faceGeo} position={[0, 0, d / 2 + 0.005]}>
          <meshStandardMaterial map={face} roughness={0.8} />
        </mesh>
      )}
      {louvres &&
        Array.from({ length: 8 }, (_, i) => {
          const y = 0.14 + i * ((h - 0.35) / 8);
          const lw = w * (1 - y / h) - 0.45;
          return lw > 0.1 ? <Box key={i} p={[0, y, d / 2 + 0.01]} s={[lw, 0.03, 0.02]} color="#6a707a" shadow={false} /> : null;
        })}
      {frame && (
        <>
          <Box p={[-w / 4, h / 2 + 0.04, d / 2 + 0.06]} r={[0, 0, slope]} s={[rafter, ft, 0.22]} color={frame} rough={0.7} />
          <Box p={[w / 4, h / 2 + 0.04, d / 2 + 0.06]} r={[0, 0, -slope]} s={[rafter, ft, 0.22]} color={frame} rough={0.7} />
          <Box p={[0, -0.02, d / 2 + 0.06]} s={[w + 0.3, ft, 0.26]} color={frame} rough={0.7} />
        </>
      )}
    </group>
  );
}

/** Hipped roof (rectangular frustum). */
function HipRoof({ p, w, d, h, top = 0.35, color = '#4b5059', map }: { p: V3; w: number; d: number; h: number; top?: number; color?: string; map?: THREE.Texture }) {
  const geo = useMemo(() => {
    const g = new THREE.CylinderGeometry(top, 1, 1, 4, 1);
    g.rotateY(Math.PI / 4);
    return g;
  }, [top]);
  return (
    <mesh geometry={geo} position={[p[0], p[1] + h / 2, p[2]]} scale={[w / 2 / 0.7071, h, d / 2 / 0.7071]} castShadow receiveShadow>
      <meshStandardMaterial color={map ? '#ffffff' : color} map={map} roughness={0.75} />
    </mesh>
  );
}

/** A tiny status LED that blinks. */
function Led({ p, color = '#46e08a', speed = 3 }: { p: V3; color?: string; speed?: number }) {
  const m = useRef<THREE.MeshStandardMaterial>(null);
  useFrame((st) => m.current && (m.current.emissiveIntensity = Math.sin(st.clock.elapsedTime * speed + p[0] * 3 + p[2]) > 0.3 ? 4 : 0.3));
  return (
    <mesh position={p}>
      <sphereGeometry args={[0.02, 6, 6]} />
      <meshStandardMaterial ref={m} color={color} emissive={color} emissiveIntensity={1} toneMapped={false} />
    </mesh>
  );
}

function SolarPanel({ p, r = 0 }: { p: V3; r?: number }) {
  return (
    <group position={p} rotation={[0, r, 0]}>
      <mesh rotation={[-0.45, 0, 0]} position={[0, 0.3, 0]} castShadow>
        <boxGeometry args={[1.0, 0.04, 0.65]} />
        <meshStandardMaterial color="#1f3a6b" metalness={0.6} roughness={0.2} />
      </mesh>
      {[-0.25, 0, 0.25].map((x) => (
        <Box key={x} p={[x, 0.305, 0]} r={[-0.45, 0, 0]} s={[0.01, 0.045, 0.64]} color="#c9d3e0" shadow={false} />
      ))}
      <Box p={[0, 0.12, -0.15]} s={[0.05, 0.3, 0.05]} color="#888" />
      <Box p={[0, 0.08, 0.15]} s={[0.05, 0.16, 0.05]} color="#888" />
    </group>
  );
}

/* ═════════════════ everyday clutter: the stuff that makes the backs of buildings feel lived-in ═════════════════ */

/** Window that faces -z (for back walls). */
export function BackWindow(props: React.ComponentProps<typeof Window>) {
  const [x, y, z] = props.p;
  return (
    <group position={[x, y, z]} rotation={[0, Math.PI, 0]}>
      <Window {...props} p={[0, 0, 0]} />
    </group>
  );
}

/** Window on a side wall; side = -1 faces -x, +1 faces +x. */
export function SideWindow({ side, ...props }: React.ComponentProps<typeof Window> & { side: 1 | -1 }) {
  const [x, y, z] = props.p;
  return (
    <group position={[x, y, z]} rotation={[0, (side * Math.PI) / 2, 0]}>
      <Window {...props} p={[0, 0, 0]} />
    </group>
  );
}

/** The green 3 kg LPG "melon" cylinder found behind every Indonesian kitchen. */
export function GasCylinder({ p, color = '#6fb33a' }: { p: V3; color?: string }) {
  return (
    <group position={p}>
      <mesh position={[0, 0.17, 0]} castShadow>
        <capsuleGeometry args={[0.1, 0.12, 4, 10]} />
        <meshStandardMaterial color={color} roughness={0.5} />
      </mesh>
      <Box p={[0, 0.36, 0]} s={[0.06, 0.06, 0.06]} color="#c9ccd1" shadow={false} />
    </group>
  );
}

export function Crate({ p, r = 0, s = 1, color = '#c79a6b' }: { p: V3; r?: number; s?: number; color?: string }) {
  return (
    <group position={p} rotation={[0, r, 0]} scale={s}>
      <Box p={[0, 0.15, 0]} s={[0.34, 0.3, 0.26]} color={color} rough={0.9} />
      <Box p={[0, 0.15, 0.131]} s={[0.3, 0.04, 0.005]} color="#8a6440" shadow={false} />
    </group>
  );
}

export function Bin({ p, color = '#2f7d4a' }: { p: V3; color?: string }) {
  return (
    <group position={p}>
      <mesh position={[0, 0.2, 0]} castShadow>
        <cylinderGeometry args={[0.13, 0.11, 0.4, 12]} />
        <meshStandardMaterial color={color} roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.41, 0]}>
        <cylinderGeometry args={[0.14, 0.14, 0.03, 12]} />
        <meshStandardMaterial color={color} roughness={0.6} />
      </mesh>
    </group>
  );
}

/** Downpipe running along a wall. */
export function Pipe({ p, h, color = '#8f9499' }: { p: V3; h: number; color?: string }) {
  return (
    <mesh position={[p[0], p[1] + h / 2, p[2]]} castShadow>
      <cylinderGeometry args={[0.03, 0.03, h, 8]} />
      <meshStandardMaterial color={color} metalness={0.3} roughness={0.5} />
    </mesh>
  );
}

export function Ladder({ p, h = 1.8, r = 0 }: { p: V3; h?: number; r?: number }) {
  return (
    <group position={p} rotation={[0.22, r, 0]}>
      {[-0.15, 0.15].map((x) => (
        <Box key={x} p={[x, h / 2, 0]} s={[0.03, h, 0.03]} color="#b9bcc0" metal={0.5} />
      ))}
      {Array.from({ length: Math.floor(h / 0.28) }, (_, i) => (
        <Box key={i} p={[0, 0.2 + i * 0.28, 0]} s={[0.3, 0.02, 0.02]} color="#b9bcc0" metal={0.5} shadow={false} />
      ))}
    </group>
  );
}

/** Clothes line strung between two points, with colourful laundry that sways. */
export function Laundry({ from, to, n = 6 }: { from: V3; to: V3; n?: number }) {
  const g = useRef<THREE.Group>(null);
  useFrame((st) => {
    if (!g.current) return;
    g.current.children.forEach((c, i) => (c.rotation.x = Math.sin(st.clock.elapsedTime * 2 + i) * 0.12));
  });
  const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to);
  const len = a.distanceTo(b);
  const mid = a.clone().add(b).multiplyScalar(0.5);
  const yaw = Math.atan2(-(b.z - a.z), b.x - a.x);
  const colors = ['#e2402f', '#f2f2ec', '#3d6fd8', '#f2c230', '#2f7d4a', '#e98bb0'];
  return (
    <group position={mid} rotation={[0, yaw, 0]}>
      <Box p={[0, 0, 0]} s={[len, 0.008, 0.008]} color="#ddd" shadow={false} />
      <group ref={g}>
        {Array.from({ length: n }, (_, i) => {
          const x = -len / 2 + ((i + 0.5) * len) / n;
          const tall = i % 3 === 1;
          return (
            <group key={i} position={[x, 0, 0]}>
              <Box p={[0, tall ? -0.17 : -0.11, 0]} s={[len / n - 0.06, tall ? 0.32 : 0.2, 0.01]} color={colors[i % colors.length]} />
            </group>
          );
        })}
      </group>
    </group>
  );
}

export function Cat({ p, r = 0, color = '#e8a33c' }: { p: V3; r?: number; color?: string }) {
  const tail = useRef<THREE.Mesh>(null);
  useFrame((st) => tail.current && (tail.current.rotation.z = 0.9 + Math.sin(st.clock.elapsedTime * 2.5) * 0.3));
  return (
    <group position={p} rotation={[0, r, 0]}>
      <mesh position={[0, 0.09, 0]} scale={[1.6, 1, 1]} castShadow>
        <sphereGeometry args={[0.07, 10, 8]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh position={[0.11, 0.15, 0]} castShadow>
        <sphereGeometry args={[0.05, 10, 8]} />
        <meshStandardMaterial color={color} />
      </mesh>
      {[-0.025, 0.025].map((z) => (
        <mesh key={z} position={[0.12, 0.2, z]}>
          <coneGeometry args={[0.018, 0.04, 4]} />
          <meshStandardMaterial color={color} />
        </mesh>
      ))}
      <mesh ref={tail} position={[-0.11, 0.12, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 0.14, 5]} />
        <meshStandardMaterial color={color} />
      </mesh>
    </group>
  );
}

/* ═════════════════ AI LAB (NW): modern office crowned with an Acehnese roof ═════════════════ */

export function AILab() {
  const lang = useLang();
  const billboard = useMemo(() => visionBillboardTexture(), []);
  const bbMat = useNightGlow(0.35, 1.1);
  const glass = useNightGlow(0.03, 0.6);
  const ornament = useMemo(() => acehOrnamentTexture(), []);
  const roofTex = useMemo(() => repeatTex(tileTexture('#9a3b2a'), 6, 2), []);
  const x = -6.6, z = -5.4, w = 3.8, d = 3.0, floors = 5, fh = 0.95;
  const H = floors * fh;
  const front = z + d / 2;
  const y0 = SIDEWALK;

  return (
    <group>
      {/* glass body inside a cream concrete grid */}
      <mesh position={[x, y0 + H / 2, z]} castShadow receiveShadow>
        <boxGeometry args={[w - 0.15, H, d - 0.15]} />
        <meshStandardMaterial ref={glass} color="#7d9db3" emissive="#ffe6b8" emissiveIntensity={0.03} metalness={0.5} roughness={0.12} />
      </mesh>
      {Array.from({ length: floors + 1 }, (_, i) => (
        <Box key={i} p={[x, y0 + i * fh, z]} s={[w + 0.1, 0.1, d + 0.1]} color="#f1ece2" rough={0.7} />
      ))}
      {Array.from({ length: 7 }, (_, i) => (
        <Box key={i} p={[x - w / 2 + 0.05 + (i * (w - 0.1)) / 6, y0 + H / 2, front + 0.02]} s={[0.1, H, 0.14]} color="#f1ece2" rough={0.7} />
      ))}
      {[-1, 1].map((s) =>
        Array.from({ length: 5 }, (_, i) => (
          <Box key={`${s}${i}`} p={[x + s * (w / 2 + 0.02), y0 + H / 2, z - d / 2 + 0.05 + (i * (d - 0.1)) / 4]} s={[0.14, H, 0.1]} color="#f1ece2" rough={0.7} />
        )),
      )}
      {/* back: fins, a zig-zag fire escape and a generator */}
      {Array.from({ length: 7 }, (_, i) => (
        <Box key={`b${i}`} p={[x - w / 2 + 0.05 + (i * (w - 0.1)) / 6, y0 + H / 2, z - d / 2 - 0.02]} s={[0.1, H, 0.14]} color="#f1ece2" rough={0.7} />
      ))}
      {Array.from({ length: floors }, (_, f) => {
        const dir = f % 2 ? 1 : -1;
        const run = 1.1;
        return (
          <group key={`st${f}`} position={[x + 0.6, y0 + f * fh, z - d / 2 - 0.45]}>
            <Box p={[dir * (run / 2 + 0.25), fh, 0]} s={[0.5, 0.05, 0.6]} color="#5d636b" metal={0.4} />
            <Box p={[0, fh / 2, 0]} r={[0, 0, dir * Math.atan2(fh, run)]} s={[Math.hypot(fh, run), 0.04, 0.5]} color="#6f757d" metal={0.4} />
            <Box p={[0, fh / 2 + 0.3, -0.25]} r={[0, 0, dir * Math.atan2(fh, run)]} s={[Math.hypot(fh, run), 0.02, 0.02]} color="#4b5059" shadow={false} />
          </group>
        );
      })}
      <group position={[x - 1.1, y0, z - d / 2 - 0.45]}>
        <Box p={[0, 0.3, 0]} s={[0.8, 0.6, 0.5]} color="#e2c230" rough={0.6} />
        <Box p={[0.1, 0.42, 0.251]} s={[0.4, 0.18, 0.01]} color="#3a3a3a" shadow={false} />
        <Led p={[-0.25, 0.48, 0.26]} color="#ff4d3a" />
      </group>
      {/* Acehnese crown: tiled hipped roof with a raised ornamented gable */}
      <HipRoof p={[x, y0 + H + 0.05, z]} w={w + 0.7} d={d + 0.7} h={0.65} top={0.62} map={roofTex} />
      <Gable p={[x, y0 + H + 0.45, z + 0.1]} w={2.4} h={1.15} d={1.9} color="#9a3b2a" frame="#f1ece2" louvres={false} face={ornament} />
      <Box p={[x, y0 + H + 1.62, z + 0.1]} s={[0.08, 0.2, 2.0]} color="#f1ece2" />
      <Sign p={[x, y0 + H - 0.42, front + 0.12]} w={2.0} h={0.42} text="AI LAB" style={{ bg: '#1e2a38', fg: '#ffffff', sub: lang === 'id' ? 'visi komputer · deep learning · MLOps' : 'computer vision · deep learning · MLOps', font: 120 }} />
      {/* entrance canopy */}
      <Box p={[x, y0 + 1.0, front + 0.55]} s={[2.2, 0.1, 1.1]} color="#f1ece2" />
      {[-0.95, 0.95].map((dx) => (
        <Box key={dx} p={[x + dx, y0 + 0.5, front + 1.0]} s={[0.08, 1.0, 0.08]} color="#3a4552" />
      ))}
      <Box p={[x, y0 + 0.45, front + 0.03]} s={[1.3, 0.85, 0.04]} color="#2b3a4a" rough={0.1} metal={0.6} />
      <Box p={[x, y0 + 0.97, front + 1.1]} s={[2.2, 0.06, 0.02]} color="#9a3b2a" />

      {/* live detection screen on the side facing the campus */}
      <group position={[x + w / 2 + 0.12, y0 + 2.3, z + 0.1]} rotation={[0, Math.PI / 2, 0]}>
        <Box p={[0, 0, -0.03]} s={[2.3, 1.35, 0.05]} color="#2a2a2a" />
        <mesh position={[0, 0, 0.002]}>
          <planeGeometry args={[2.15, 1.2]} />
          <meshStandardMaterial ref={bbMat} map={billboard} emissiveMap={billboard} emissive="#ffffff" emissiveIntensity={0.35} />
        </mesh>
      </group>
      <ACUnit p={[x - w / 2 - 0.15, y0 + 1.6, z + 0.4]} r={[0, -Math.PI / 2, 0]} />
      <ACUnit p={[x - w / 2 - 0.15, y0 + 2.6, z - 0.5]} r={[0, -Math.PI / 2, 0]} />
      <PottedPlant p={[x - 1.35, y0, front + 1.0]} s={1.2} />
      <PottedPlant p={[x + 1.35, y0, front + 1.0]} s={1.2} />
    </group>
  );
}

/* ═════════════════ CAMPUS (NE): USK central administration building ═════════════════ */

function Flag({ p }: { p: V3 }) {
  const geo = useMemo(() => new THREE.PlaneGeometry(0.9, 0.6, 12, 4), []);
  const base = useMemo(() => Float32Array.from(geo.attributes.position.array), [geo]);
  const tex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 4;
    c.height = 4;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#d7262e';
    ctx.fillRect(0, 0, 4, 2);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 2, 4, 2);
    const t = new THREE.CanvasTexture(c);
    t.magFilter = THREE.NearestFilter;
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  useFrame((st) => {
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const t = st.clock.elapsedTime;
    for (let i = 0; i < pos.count; i++) {
      const x = base[i * 3] + 0.45;
      pos.setZ(i, Math.sin(x * 6 - t * 4) * 0.06 * x);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  });
  return (
    <group position={p}>
      <mesh position={[0, 2.6, 0]} castShadow>
        <cylinderGeometry args={[0.03, 0.045, 5.2, 8]} />
        <meshStandardMaterial color="#e2e2dc" metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh geometry={geo} position={[0.47, 4.85, 0]} castShadow>
        <meshStandardMaterial map={tex} side={THREE.DoubleSide} roughness={0.9} />
      </mesh>
      <Box p={[0, 0.1, 0]} s={[0.6, 0.2, 0.6]} color="#d8d4cc" />
    </group>
  );
}

function Hedge({ p, w, d = 0.35 }: { p: V3; w: number; d?: number }) {
  return (
    <group position={p}>
      <Box p={[0, 0.12, 0]} s={[w, 0.24, d]} color="#4f8a3a" rough={1} />
      <Box p={[0, 0.26, 0]} s={[w - 0.05, 0.05, d - 0.05]} color="#e2552f" rough={1} />
    </group>
  );
}

const USK_WHITE = '#f4f5f2';
const USK_GLASS = '#5f7d74';

export function Campus() {
  const cx = 6.9, y0 = SIDEWALK;
  const fh = 0.85, floors = 4;
  const wingH = fh * floors + 0.15;
  const wingZ = -6.6, wingD = 2.4, wingFront = wingZ + wingD / 2;
  const coreW = 3.2, coreZ = -6.2, coreD = 2.8, coreFront = coreZ + coreD / 2;
  const coreH = wingH + 0.2;
  const portFront = -3.95;
  const colH = 3 * fh + 0.1;
  const wings: [number, number][] = [
    [2.1, cx - coreW / 2],
    [cx + coreW / 2, 11.7],
  ];

  return (
    <group>
      {/* wings: four floors, wide green-tinted windows, dark sun-shade bands, square pilasters */}
      {wings.map(([a, b]) => {
        const wx = (a + b) / 2;
        const ww = b - a;
        const cols = 3;
        const bay = (ww - 0.3) / cols;
        return (
          <group key={a}>
            <Box p={[wx, y0 + wingH / 2, wingZ]} s={[ww, wingH, wingD]} color={USK_WHITE} rough={0.85} />
            {Array.from({ length: floors }, (_, f) =>
              Array.from({ length: cols }, (_, i) => (
                <Window
                  key={`${f}${i}`}
                  p={[a + 0.15 + bay * (i + 0.5), y0 + 0.42 + f * fh, wingFront + 0.01]}
                  w={bay - 0.3}
                  h={0.5}
                  frame={USK_WHITE}
                  glass={USK_GLASS}
                  glow="#e9f4ff"
                  lattice
                  sill={false}
                />
              )),
            )}
            {[1, 3].map((f) => (
              <Box key={f} p={[wx, y0 + f * fh - 0.05, wingFront + 0.1]} s={[ww, 0.16, 0.2]} color="#3d434c" />
            ))}
            {/* the back is a working façade: plain windows and a row of AC units */}
            {Array.from({ length: floors }, (_, f) =>
              Array.from({ length: cols + 1 }, (_, i) => (
                <BackWindow
                  key={`bk${f}${i}`}
                  p={[a + 0.35 + i * ((ww - 0.7) / cols), y0 + 0.42 + f * fh, wingZ - wingD / 2 - 0.01]}
                  w={0.45}
                  h={0.45}
                  frame={USK_WHITE}
                  glass={USK_GLASS}
                  glow="#e9f4ff"
                  sill={false}
                />
              )),
            )}
            {[1, 2].map((f) => (
              <ACUnit key={`ac${f}`} p={[wx + (f === 1 ? -0.5 : 0.6), y0 + f * fh + 0.05, wingZ - wingD / 2 - 0.2]} r={[0, Math.PI, 0]} />
            ))}
            {Array.from({ length: cols + 1 }, (_, i) => (
              <Box key={i} p={[a + 0.15 + bay * i, y0 + wingH / 2, wingFront + 0.08]} s={[0.18, wingH, 0.2]} color={USK_WHITE} rough={0.8} />
            ))}
          </group>
        );
      })}
      {/* white eave fascia + big dark hipped roof */}
      <Box p={[cx, y0 + wingH + 0.05, wingZ]} s={[9.9, 0.18, wingD + 0.7]} color={USK_WHITE} rough={0.8} />
      <HipRoof p={[cx, y0 + wingH + 0.14, wingZ]} w={9.8} d={wingD + 0.6} h={0.85} top={0.3} />

      {/* central block, taller, with the huge outer gable */}
      <Box p={[cx, y0 + coreH / 2, coreZ]} s={[coreW, coreH, coreD]} color={USK_WHITE} rough={0.85} />
      {Array.from({ length: floors }, (_, f) =>
        [-1, 1].map((s) => (
          <Window
            key={`${f}${s}`}
            p={[cx + s * 1.3, y0 + 0.42 + f * fh, coreFront + 0.01]}
            w={0.36}
            h={0.5}
            frame={USK_WHITE}
            glass={USK_GLASS}
            glow="#e9f4ff"
            sill={false}
          />
        )),
      )}
      <Gable p={[cx, y0 + coreH + 0.1, coreZ + 0.25]} w={coreW + 1.1} h={2.0} d={coreD + 0.5} />

      {/* portico: tall columns up to the inner gable, sign band across the middle */}
      {[-1.45, -0.55, 0.55, 1.45].map((dx) => (
        <group key={dx}>
          <mesh position={[cx + dx, y0 + colH / 2, portFront + 0.15]} castShadow>
            <cylinderGeometry args={[0.11, 0.12, colH, 16]} />
            <meshStandardMaterial color={USK_WHITE} roughness={0.6} />
          </mesh>
          <Box p={[cx + dx, y0 + 0.15, portFront + 0.15]} s={[0.3, 0.3, 0.3]} color="#a3c83a" />
        </group>
      ))}
      <Box p={[cx, y0 + colH + 0.05, (portFront + coreFront) / 2 + 0.05]} s={[3.5, 0.14, coreFront - portFront + 0.4]} color={USK_WHITE} rough={0.8} />
      <Gable p={[cx, y0 + colH + 0.16, (portFront + coreFront) / 2 + 0.05]} w={3.4} h={1.2} d={coreFront - portFront + 0.3} />
      <Box p={[cx, y0 + 1.55, portFront + 0.36]} s={[3.4, 0.5, 0.14]} color={USK_WHITE} rough={0.8} />
      <Sign
        p={[cx, y0 + 1.55, portFront + 0.445]}
        w={2.8}
        h={0.4}
        text="UNIVERSITAS SYIAH KUALA"
        style={{ bg: USK_WHITE, fg: '#26292e', sub: 'KANTOR PUSAT ADMINISTRASI', font: 92 }}
        depth={0.02}
        lit={false}
      />
      {/* dark glass entrance + windows behind the portico */}
      <Box p={[cx, y0 + 0.65, coreFront + 0.02]} s={[2.2, 1.3, 0.04]} color="#1e262d" rough={0.15} metal={0.5} />
      {[2, 3].map((f) => (
        <Window key={f} p={[cx, y0 + 0.42 + f * fh, coreFront + 0.01]} w={1.6} h={0.5} frame={USK_WHITE} glass={USK_GLASS} glow="#e9f4ff" lattice sill={false} />
      ))}
      {[0, 1, 2].map((i) => (
        <Box key={i} p={[cx, y0 + 0.03 + i * 0.03, portFront + 0.55 - i * 0.25]} s={[3.6 - i * 0.2, 0.06 + i * 0.06, 0.5]} color="#e4e2dc" />
      ))}

      {/* front lawn, flag, palms and flowering hedges */}
      <Grass p={[cx, y0 + 0.006, -2.8]} s={[10.2, 2.4]} color="#86b85a" />
      <Box p={[cx, y0 + 0.012, -2.8]} s={[1.4, 0.02, 2.4]} color="#d9d6cf" shadow={false} />
      <Flag p={[cx + 2.3, y0, -2.45]} />
      <Hedge p={[cx - 3.1, y0, -1.95]} w={3.6} />
      <Hedge p={[cx + 3.1, y0, -1.95]} w={3.6} />
      <Hedge p={[cx - 2.9, y0, -3.7]} w={2.6} d={0.3} />
      <Hedge p={[cx + 2.9, y0, -3.7]} w={2.6} d={0.3} />
      <Palm p={[cx - 4.6, y0, -3.0]} s={0.95} lean={0.12} />
      <Palm p={[cx + 4.6, y0, -2.9]} s={1.05} lean={-0.14} />
      <Bush p={[cx - 1.2, y0, -2.5]} s={0.8} color="#5f9e45" />
      <Bush p={[cx + 1.2, y0, -2.5]} s={0.8} color="#5f9e45" />
    </group>
  );
}

/* ═════════════════ WARKOP (About, SW) — faces +x ═════════════════ */

function PlasticChair({ p, r = 0, color = '#e2402f' }: { p: V3; r?: number; color?: string }) {
  return (
    <group position={p} rotation={[0, r, 0]}>
      <Box p={[0, 0.25, 0]} s={[0.28, 0.04, 0.28]} color={color} rough={0.4} />
      <Box p={[0, 0.42, -0.13]} s={[0.28, 0.32, 0.03]} color={color} rough={0.4} />
      {[
        [-0.12, -0.12],
        [0.12, -0.12],
        [-0.12, 0.12],
        [0.12, 0.12],
      ].map(([x, z]) => (
        <Box key={`${x}${z}`} p={[x, 0.12, z]} s={[0.03, 0.25, 0.03]} color={color} rough={0.4} />
      ))}
    </group>
  );
}

function CafeTable({ p, laptop = false }: { p: V3; laptop?: boolean }) {
  return (
    <group position={p}>
      <Box p={[0, 0.42, 0]} s={[0.9, 0.04, 0.5]} color="#a8693f" rough={0.6} />
      {[
        [-0.4, -0.2],
        [0.4, -0.2],
        [-0.4, 0.2],
        [0.4, 0.2],
      ].map(([x, z]) => (
        <Box key={`${x}${z}`} p={[x, 0.2, z]} s={[0.04, 0.4, 0.04]} color="#555" />
      ))}
      {[-0.25, 0.3].map((x) => (
        <mesh key={x} position={[x, 0.49, 0.1]}>
          <cylinderGeometry args={[0.035, 0.03, 0.09, 10]} />
          <meshStandardMaterial color="#6b3e22" transparent opacity={0.85} />
        </mesh>
      ))}
      {laptop && (
        <group position={[0, 0.45, -0.05]} rotation={[0, 0.2, 0]}>
          <Box p={[0, 0.01, 0]} s={[0.3, 0.02, 0.2]} color="#9aa3ad" metal={0.6} />
          <mesh position={[0, 0.11, -0.09]} rotation={[-0.25, 0, 0]}>
            <boxGeometry args={[0.3, 0.2, 0.012]} />
            <meshStandardMaterial color="#1d2633" emissive="#4fb8ff" emissiveIntensity={0.6} />
          </mesh>
        </group>
      )}
    </group>
  );
}

export function Warkop() {
  const lang = useLang();
  const wall = useMemo(() => wallTexture('#f1dcc2', 41), []);
  const roof = useMemo(() => repeatTex(tileTexture('#c4552f'), 3, 2), []);
  const ornament = useMemo(() => repeatTex(acehOrnamentTexture(), 3, 1), []);
  const inner = useNightGlow(0.12, 0.9);
  const w = 3.4, d = 3.0, h = 2.5;
  const roofGeo = useMemo(() => {
    const s = new THREE.Shape();
    const half = d / 2 + 0.5;
    s.moveTo(-half, 0);
    s.lineTo(0, 1.0);
    s.lineTo(half, 0);
    s.lineTo(-half, 0);
    const g = new THREE.ExtrudeGeometry(s, { depth: w + 0.4, bevelEnabled: false });
    g.translate(0, 0, -(w + 0.4) / 2);
    return g;
  }, []);
  const front = d / 2;

  return (
    <group position={[-4.15, SIDEWALK, 6.9]} rotation={[0, Math.PI / 2, 0]}>
      <mesh position={[0, h / 2, -d / 2 + 0.06]} castShadow receiveShadow>
        <boxGeometry args={[w, h, 0.12]} />
        <meshStandardMaterial map={wall} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (w / 2 - 0.06), h / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.12, h, d]} />
          <meshStandardMaterial map={wall} />
        </mesh>
      ))}
      <Box p={[0, 0.02, 0]} s={[w, 0.04, d]} color="#bfb3a1" />
      <mesh geometry={roofGeo} position={[0, h, 0]} rotation={[0, Math.PI / 2, 0]} castShadow receiveShadow>
        <meshStandardMaterial map={roof} roughness={0.8} />
      </mesh>
      <Box p={[0, h - 0.02, 0]} s={[w + 0.25, 0.1, d + 0.25]} color="#6b4630" />
      {/* Acehnese ornament band along the front beam */}
      <mesh position={[0, h - 0.17, front + 0.005]}>
        <planeGeometry args={[w, 0.2]} />
        <meshStandardMaterial map={ornament} />
      </mesh>
      <mesh position={[0, 1.3, -d / 2 + 0.125]}>
        <planeGeometry args={[w - 0.3, 2.2]} />
        <meshStandardMaterial ref={inner} color="#5a3a26" emissive="#ffb766" emissiveIntensity={0.12} />
      </mesh>
      {/* coffee counter: tall kettles and the cloth strainer of Aceh kopi saring */}
      <Box p={[0, 0.5, -0.75]} s={[2.4, 1.0, 0.5]} color="#8d5a36" />
      <Box p={[0, 1.02, -0.75]} s={[2.5, 0.05, 0.58]} color="#e9dcc3" />
      {[-0.75, -0.4].map((dx) => (
        <group key={dx} position={[dx, 1.18, -0.8]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.11, 0.13, 0.26, 14]} />
            <meshStandardMaterial color="#c9ccd1" metalness={0.8} roughness={0.25} />
          </mesh>
          <mesh position={[0.14, 0.04, 0]} rotation={[0, 0, -0.9]}>
            <cylinderGeometry args={[0.018, 0.025, 0.2, 6]} />
            <meshStandardMaterial color="#c9ccd1" metalness={0.8} roughness={0.25} />
          </mesh>
        </group>
      ))}
      <mesh position={[0.25, 1.5, -0.8]}>
        <coneGeometry args={[0.1, 0.38, 10, 1, true]} />
        <meshStandardMaterial color="#e9dcc3" side={THREE.DoubleSide} />
      </mesh>
      <Box p={[0.25, 1.72, -0.8]} s={[0.28, 0.02, 0.02]} color="#555" />
      {[0.7, 0.95].map((dx, i) => (
        <mesh key={dx} position={[dx, 1.17, -0.75]}>
          <cylinderGeometry args={[0.09, 0.09, 0.22, 12]} />
          <meshStandardMaterial color={i ? '#e8a33c' : '#c65a3a'} />
        </mesh>
      ))}
      <Sign p={[0, 1.85, -d / 2 + 0.14]} w={1.4} h={0.32} text="KOPI GAYO" style={{ bg: '#2f7d4a', fg: '#fff4e2', font: 110 }} depth={0.03} />
      {/* long tables, plastic chairs, a laptop or two */}
      <CafeTable p={[-0.75, 0, 0.5]} laptop />
      <PlasticChair p={[-0.95, 0, 0.9]} r={Math.PI} />
      <PlasticChair p={[-0.5, 0, 0.9]} r={Math.PI} color="#3d6fd8" />
      <PlasticChair p={[-0.75, 0, 0.1]} />
      <CafeTable p={[0.85, 0, 0.55]} />
      <PlasticChair p={[0.65, 0, 0.95]} r={Math.PI} color="#3d6fd8" />
      <PlasticChair p={[1.05, 0, 0.95]} r={Math.PI} />
      <Awning p={[0, h - 0.3, front]} w={w} d={0.8} a="#2f7d4a" b="#f7efe0" />
      <StringLights from={[-w / 2, h - 0.6, front + 0.75]} to={[w / 2, h - 0.6, front + 0.75]} sag={0.12} />
      <Sign
        p={[0, h + 0.4, front + 0.2]}
        w={2.6}
        h={0.5}
        text={lang === 'id' ? 'WARKOP AKBAR' : "AKBAR'S COFFEE"}
        style={{ bg: '#2a2622', fg: '#ffd27a', sub: 'sanger · kopi saring · free wifi', font: 100 }}
      />
      <PottedPlant p={[-w / 2 - 0.3, 0, front - 0.2]} s={1.1} />
      {/* back: kitchen door, barred window, gas cylinders, crates, AC, downpipe */}
      <Box p={[0.9, 0.55, -d / 2 - 0.01]} s={[0.55, 1.05, 0.04]} color="#5a3a26" />
      <Box p={[0.9, 1.12, -d / 2 - 0.12]} s={[0.75, 0.05, 0.25]} color="#9a3b2a" />
      <BackWindow p={[-0.55, 1.45, -d / 2 - 0.01]} w={0.6} h={0.5} frame="#5a3a26" lattice />
      {[-1.3, -1.05, -0.8].map((gx) => (
        <GasCylinder key={gx} p={[gx, 0, -d / 2 - 0.2]} />
      ))}
      <Crate p={[0.2, 0, -d / 2 - 0.22]} />
      <Crate p={[0.2, 0.3, -d / 2 - 0.22]} r={0.3} color="#e2402f" />
      <ACUnit p={[-1.2, 2.0, -d / 2 - 0.12]} r={[0, Math.PI, 0]} />
      <Pipe p={[1.58, 0, -d / 2 - 0.05]} h={2.5} />
      <SideWindow side={-1} p={[-w / 2 - 0.01, 1.45, -0.3]} w={0.6} h={0.55} frame="#5a3a26" lattice />
      <Box p={[w / 2 + 0.03, 1.3, -0.8]} s={[0.05, 0.3, 0.22]} color="#c9ccd1" />
      <NightLight p={[0, 1.8, 0.4]} />
    </group>
  );
}

/* ═════════════════ BENGKEL (Skills, SW) — two-storey ruko, faces +x ═════════════════ */

function Oscilloscope({ p }: { p: V3 }) {
  const trace = useRef<THREE.Mesh>(null);
  useFrame((st) => trace.current && (trace.current.position.x = Math.sin(st.clock.elapsedTime * 3) * 0.05));
  return (
    <group position={p}>
      <Box p={[0, 0.13, 0]} s={[0.45, 0.26, 0.3]} color="#d9dde2" />
      <mesh position={[-0.06, 0.14, 0.151]}>
        <planeGeometry args={[0.24, 0.17]} />
        <meshStandardMaterial color="#06220f" emissive="#0c3d1c" />
      </mesh>
      <mesh ref={trace} position={[-0.06, 0.14, 0.153]}>
        <torusGeometry args={[0.04, 0.006, 4, 16, Math.PI]} />
        <meshStandardMaterial color="#46e08a" emissive="#46e08a" emissiveIntensity={2} toneMapped={false} />
      </mesh>
    </group>
  );
}

function RobotArm({ p }: { p: V3 }) {
  const a = useRef<THREE.Group>(null);
  const b = useRef<THREE.Group>(null);
  useFrame((st) => {
    const t = st.clock.elapsedTime;
    if (a.current) a.current.rotation.y = Math.sin(t * 0.8) * 0.9;
    if (b.current) b.current.rotation.z = -0.6 + Math.sin(t * 1.3) * 0.4;
  });
  return (
    <group position={p}>
      <mesh position={[0, 0.04, 0]}>
        <cylinderGeometry args={[0.12, 0.14, 0.08, 16]} />
        <meshStandardMaterial color="#2a2a2a" />
      </mesh>
      <group ref={a}>
        <mesh position={[0, 0.22, 0]} castShadow>
          <boxGeometry args={[0.07, 0.3, 0.07]} />
          <meshStandardMaterial color="#f08a24" />
        </mesh>
        <group ref={b} position={[0, 0.37, 0]}>
          <mesh position={[0.11, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <boxGeometry args={[0.06, 0.24, 0.06]} />
            <meshStandardMaterial color="#f08a24" />
          </mesh>
          <Box p={[0.24, -0.03, 0]} s={[0.04, 0.08, 0.08]} color="#333" />
        </group>
      </group>
    </group>
  );
}

function DevBoard({ p, r = 0 }: { p: V3; r?: number }) {
  return (
    <group position={p} rotation={[0, r, 0]}>
      <Box p={[0, 0.01, 0]} s={[0.2, 0.02, 0.1]} color="#1f6b3a" shadow={false} />
      <Box p={[0.02, 0.03, 0]} s={[0.07, 0.02, 0.06]} color="#c9ccd1" metal={0.7} shadow={false} />
      <Led p={[-0.07, 0.03, 0.03]} speed={6} />
    </group>
  );
}

export function Bengkel() {
  const lang = useLang();
  const wall = useMemo(() => wallTexture('#cfe0dc', 51), []);
  const w = 3.2, d = 3.0, h1 = 2.0, h2 = 1.5;
  const H = h1 + h2;
  const front = d / 2;
  return (
    <group position={[-4.15, SIDEWALK, 3.4]} rotation={[0, Math.PI / 2, 0]}>
      {/* back + sides full height, upper front wall */}
      <mesh position={[0, H / 2, -d / 2 + 0.06]} castShadow receiveShadow>
        <boxGeometry args={[w, H, 0.12]} />
        <meshStandardMaterial map={wall} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (w / 2 - 0.06), H / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.12, H, d]} />
          <meshStandardMaterial map={wall} />
        </mesh>
      ))}
      <mesh position={[0, h1 + h2 / 2, front - 0.06]} castShadow receiveShadow>
        <boxGeometry args={[w, h2, 0.12]} />
        <meshStandardMaterial map={wall} />
      </mesh>
      <Box p={[0, H + 0.08, 0]} s={[w + 0.1, 0.16, d + 0.1]} color="#9aa3ad" />
      <Box p={[0, 0.02, 0]} s={[w, 0.04, d]} color="#8d9096" />
      {/* ground floor: rolling door almost up, workshop inside */}
      <Shutter p={[0, (h1 - 0.2) / 2, front - 0.02]} w={w - 0.24} h={h1 - 0.2} color="#e08a2a" open={0.82} />
      <Box p={[0, 0.88, -0.75]} s={[2.4, 0.06, 0.7]} color="#a8693f" />
      {[-1.1, 1.1].map((x) => (
        <Box key={x} p={[x, 0.43, -0.75]} s={[0.06, 0.86, 0.6]} color="#555" />
      ))}
      <Oscilloscope p={[-0.8, 0.91, -0.85]} />
      <RobotArm p={[0.75, 0.91, -0.75]} />
      <DevBoard p={[-0.2, 0.92, -0.6]} r={0.3} />
      <DevBoard p={[0.15, 0.92, -0.65]} r={-0.2} />
      <Box p={[0, 1.5, -d / 2 + 0.14]} s={[2.0, 0.6, 0.02]} color="#c79a6b" shadow={false} />
      {[-0.7, -0.4, -0.1, 0.25, 0.55, 0.8].map((x, i) => (
        <Box key={x} p={[x, 1.5 + (i % 2) * 0.08, -d / 2 + 0.16]} s={[0.05, 0.26 + (i % 3) * 0.06, 0.02]} color={['#e2402f', '#3d6fd8', '#555', '#f2c230'][i % 4]} shadow={false} />
      ))}
      <group position={[-1.15, 0, 0.3]}>
        <Box p={[0, 0.3, 0]} s={[0.5, 0.6, 0.5]} color="#2a2a2a" />
        <Box p={[0, 0.75, 0]} s={[0.5, 0.3, 0.5]} color="#f08a24" rough={0.4} />
        <Box p={[0, 0.66, 0]} s={[0.25, 0.08, 0.25]} color="#46a0e0" />
      </group>
      {/* balcony with the shop sign, upper windows, AC */}
      <Box p={[0, h1, front + 0.25]} s={[w + 0.1, 0.14, 0.5]} color="#e9e4da" />
      <Sign
        p={[0, h1 + 0.36, front + 0.5]}
        w={2.9}
        h={0.55}
        text={lang === 'id' ? 'BENGKEL HARDWARE' : 'HARDWARE WORKSHOP'}
        style={{ bg: '#f2c230', fg: '#2a2622', sub: 'ESP32 · Arduino · servis & solder', font: 92 }}
      />
      {[-0.8, 0.8].map((x) => (
        <Window key={x} p={[x, h1 + 0.85, front + 0.01]} w={0.7} h={0.6} frame="#3f6f6a" lattice />
      ))}
      <ACUnit p={[w / 2 + 0.2, h1 + 0.5, 0.4]} r={[0, Math.PI / 2, 0]} />
      {/* roof: solar panels, water tank, drone pad */}
      <Railing p={[0, H + 0.16, front - 0.05]} w={w} h={0.3} color="#6f7276" />
      <SolarPanel p={[-0.75, H + 0.16, -0.6]} />
      <SolarPanel p={[0.45, H + 0.16, -0.6]} />
      <WaterTank p={[-1.1, H + 0.16, 0.6]} />
      <mesh position={[0.8, H + 0.17, 0.6]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.4, 24]} />
        <meshStandardMaterial color="#f2c230" />
      </mesh>
      <Box p={[0.8, H + 0.175, 0.6]} s={[0.36, 0.005, 0.06]} color="#2a2622" shadow={false} />
      <Scooter p={[1.6, 0, 1.0]} r={Math.PI / 2} />
      {/* back: door, upstairs windows, ladder to the roof, cable spool, crates, AC */}
      <Box p={[-0.9, 0.55, -d / 2 - 0.01]} s={[0.55, 1.05, 0.04]} color="#3f6f6a" />
      {[-0.7, 0.7].map((wx) => (
        <BackWindow key={wx} p={[wx, h1 + 0.8, -d / 2 - 0.01]} w={0.6} h={0.55} frame="#3f6f6a" lattice />
      ))}
      <BackWindow p={[0.7, 1.2, -d / 2 - 0.01]} w={0.5} h={0.45} frame="#3f6f6a" />
      <Ladder p={[1.3, 0, -d / 2 - 0.35]} h={3.5} r={Math.PI} />
      <mesh position={[0.2, 0.18, -d / 2 - 0.3]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.18, 0.18, 0.16, 16]} />
        <meshStandardMaterial color="#e08a2a" />
      </mesh>
      <Crate p={[-0.35, 0, -d / 2 - 0.25]} color="#7a7d80" />
      <ACUnit p={[-0.2, h1 + 0.2, -d / 2 - 0.12]} r={[0, Math.PI, 0]} />
      <Pipe p={[-1.55, 0, -d / 2 - 0.05]} h={H} />
      {[-1, 1].map((sd) => (
        <SideWindow key={sd} side={sd as 1 | -1} p={[sd * (w / 2 + 0.01), h1 + 0.8, 0]} w={0.6} h={0.5} frame="#3f6f6a" lattice />
      ))}
      <NightLight p={[0, 1.6, 0]} color="#fff1d0" power={5} />
    </group>
  );
}

/* ═════════════════ MUSEUM RUMOH ACEH (IoT, SE) ═════════════════ */

function Kecapi({ p }: { p: V3 }) {
  const peg = useRef<THREE.Group>(null);
  useFrame((st) => peg.current && (peg.current.rotation.x = Math.sin(st.clock.elapsedTime * 1.5) * 0.6));
  return (
    <group position={p}>
      {/* exhibited in the shade under the house, the way a rumoh Aceh's kolong is used */}
      <Box p={[0, 0.03, 0]} s={[1.5, 0.06, 0.8]} color="#7a4a2a" />
      <Box p={[0, 0.35, 0]} s={[1.2, 0.6, 0.5]} color="#8a5a3a" />
      <group position={[0, 0.72, 0]} rotation={[0, 0, 0.05]}>
        <RoundedBox args={[1.1, 0.1, 0.28]} radius={0.04} castShadow>
          <meshStandardMaterial color="#9a5a34" roughness={0.6} />
        </RoundedBox>
        {[-0.08, -0.03, 0.02, 0.07].map((z) => (
          <Box key={z} p={[0, 0.055, z]} s={[1.0, 0.006, 0.006]} color="#e9e3d0" shadow={false} />
        ))}
        <group ref={peg} position={[0.5, 0.07, 0.1]}>
          <Box p={[0, 0.04, 0]} s={[0.03, 0.08, 0.03]} color="#3a2a1c" shadow={false} />
        </group>
        {/* ESP32 + servo clamped on the head: the auto-tuner */}
        <Box p={[0.42, 0.08, -0.06]} s={[0.12, 0.03, 0.08]} color="#1f6b3a" shadow={false} />
        <Led p={[0.38, 0.105, -0.04]} color="#4fb8ff" speed={4} />
        <Box p={[0.5, 0.09, -0.06]} s={[0.07, 0.06, 0.05]} color="#2a5fb0" shadow={false} />
      </group>
    </group>
  );
}

export function Museum() {
  const lang = useLang();
  const wood = useMemo(() => woodTexture('#7a4a2a'), []);
  const thatch = useMemo(() => repeatTex(woodTexture('#5e4330'), 2, 3), []);
  const ornament = useMemo(() => repeatTex(acehOrnamentTexture(), 4, 1), []);
  const gableOrn = useMemo(() => acehOrnamentTexture(), []);
  const x = 6.0, z = 5.4, w = 4.6, d = 2.8;
  const stilt = 1.35, bodyH = 1.5;
  const y0 = SIDEWALK;

  const roofGeo = useMemo(() => {
    const s = new THREE.Shape();
    const half = d / 2 + 0.45;
    s.moveTo(-half, 0);
    s.lineTo(0, 1.45);
    s.lineTo(half, 0);
    s.lineTo(-half, 0);
    const g = new THREE.ExtrudeGeometry(s, { depth: w + 0.5, bevelEnabled: false });
    g.translate(0, 0, -(w + 0.5) / 2);
    return g;
  }, []);
  const gableGeo = useMemo(() => {
    const s = new THREE.Shape();
    const half = d / 2 - 0.05;
    s.moveTo(-half, 0);
    s.lineTo(0, 1.25);
    s.lineTo(half, 0);
    s.lineTo(-half, 0);
    const g = new THREE.ShapeGeometry(s);
    const pos = g.attributes.position;
    const uv = new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i++) {
      uv[i * 2] = (pos.getX(i) / (2 * half) + 0.5) * 3;
      uv[i * 2 + 1] = (pos.getY(i) / 1.25) * 2;
    }
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    return g;
  }, []);
  const gableTex = useMemo(() => {
    const t = gableOrn.clone();
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.needsUpdate = true;
    return t;
  }, [gableOrn]);

  return (
    <group>
      <Grass p={[x + 0.2, y0 + 0.006, z + 0.5]} s={[5.0, 3.8]} color="#93c264" />
      <group position={[x, y0, z]}>
        {[-2.1, -1.05, 0, 1.05, 2.1].flatMap((sx) =>
          [-1.25, 0, 1.25].map((sz) => (
            <mesh key={`${sx}${sz}`} position={[sx, stilt / 2, sz]} castShadow>
              <cylinderGeometry args={[0.085, 0.1, stilt, 10]} />
              <meshStandardMaterial color="#5a3820" roughness={0.9} />
            </mesh>
          )),
        )}
        {[-1.4, -0.9].map((sx, i) => (
          <mesh key={sx} position={[sx, 0.25, -0.5 + i * 0.3]} castShadow>
            <sphereGeometry args={[0.22, 12, 10]} />
            <meshStandardMaterial color="#8a5a3a" roughness={0.7} />
          </mesh>
        ))}
        <Kecapi p={[0.525, 0, 0.62]} />
        <Sign p={[0.525, 1.15, 1.06]} w={0.85} h={0.17} text="SMART KECAPI" style={{ bg: '#3a2416', fg: '#ffd27a', font: 120 }} depth={0.02} />
        {/* a sensor node tucked under the house, quietly logging */}
        <group position={[1.2, 0, -0.6]}>
          <Box p={[0, 0.4, 0]} s={[0.04, 0.8, 0.04]} color="#ccc" />
          <Box p={[0, 0.82, 0]} s={[0.22, 0.16, 0.12]} color="#f2f2ec" />
          <Led p={[0.06, 0.86, 0.065]} />
        </group>
        <Box p={[0, stilt, 0]} s={[w + 0.3, 0.14, d + 0.3]} color="#6b4630" />
        <mesh position={[0, stilt + bodyH / 2 + 0.07, 0]} castShadow receiveShadow>
          <boxGeometry args={[w, bodyH, d]} />
          <meshStandardMaterial map={wood} roughness={0.85} />
        </mesh>
        {[stilt + 0.25, stilt + bodyH - 0.05].map((y) => (
          <mesh key={y} position={[0, y, d / 2 + 0.006]}>
            <planeGeometry args={[w, 0.2]} />
            <meshStandardMaterial map={ornament} />
          </mesh>
        ))}
        {[-1.5, -0.6, 0.6, 1.5].map((wx) => (
          <group key={wx}>
            <Window p={[wx, stilt + 0.92, d / 2 + 0.01]} w={0.45} h={0.55} frame="#3a2416" glow="#ffc27a" />
            <Box p={[wx - 0.36, stilt + 0.92, d / 2 + 0.06]} s={[0.24, 0.6, 0.03]} r={[0, -0.5, 0]} color="#2f7d4a" />
          </group>
        ))}
        <Box p={[0, stilt + 0.62, d / 2 + 0.02]} s={[0.5, 0.95, 0.04]} color="#3a2416" />
        {[-1.5, -0.5, 0.5, 1.5].map((wx) => (
          <BackWindow key={`bw${wx}`} p={[wx, stilt + 0.92, -d / 2 - 0.01]} w={0.45} h={0.55} frame="#3a2416" glow="#ffc27a" />
        ))}
        <mesh position={[0, stilt + bodyH - 0.05, -d / 2 - 0.006]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[w, 0.2]} />
          <meshStandardMaterial map={ornament} />
        </mesh>
        <Laundry from={[-2.1, stilt - 0.15, -1.25]} to={[-1.05, stilt - 0.15, -1.25]} n={4} />
        {Array.from({ length: 6 }, (_, i) => (
          <Box key={i} p={[0, stilt - 0.15 - i * 0.22, d / 2 + 0.2 + i * 0.2]} s={[0.7, 0.06, 0.22]} color="#7a4a2a" />
        ))}
        {[-0.38, 0.38].map((sx) => (
          <Box key={sx} p={[sx, stilt / 2 + 0.05, d / 2 + 0.7]} s={[0.05, 1.6, 0.05]} r={[-0.75, 0, 0]} color="#5a3820" />
        ))}
        <mesh geometry={roofGeo} position={[0, stilt + bodyH + 0.07, 0]} rotation={[0, Math.PI / 2, 0]} castShadow receiveShadow>
          <meshStandardMaterial map={thatch} roughness={0.95} />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} geometry={gableGeo} position={[s * (w / 2 + 0.01), stilt + bodyH + 0.08, 0]} rotation={[0, (s * Math.PI) / 2, 0]}>
            <meshStandardMaterial map={gableTex} side={THREE.DoubleSide} />
          </mesh>
        ))}
        <Box p={[0, stilt + bodyH + 1.52, 0]} s={[w + 0.6, 0.08, 0.12]} color="#2f2218" />
        {/* a modest solar panel on the roof slope powers the sensors */}
        <mesh position={[1.2, stilt + bodyH + 0.85, 0.75]} rotation={[0.86, 0, 0]}>
          <boxGeometry args={[0.9, 0.6, 0.03]} />
          <meshStandardMaterial color="#1f3a6b" metalness={0.6} roughness={0.2} />
        </mesh>
        <Sign p={[0, stilt + bodyH + 0.42, d / 2 + 0.47]} w={1.7} h={0.36} text={lang === 'id' ? 'MUSEUM IoT' : 'IoT MUSEUM'} style={{ bg: '#3a2416', fg: '#ffd27a', sub: 'Rumoh Aceh', font: 104 }} />
      </group>
      
      <NightLight p={[x, y0 + 2.4, z + 2.4]} power={6} />
    </group>
  );
}

/* ═════════════════ SMART GARDEN (next to the museum) ═════════════════ */

function SoilSensor({ p }: { p: V3 }) {
  return (
    <group position={p}>
      <Box p={[0, 0.2, 0]} s={[0.03, 0.4, 0.03]} color="#ddd" />
      <Box p={[0, 0.42, 0]} s={[0.1, 0.07, 0.06]} color="#2a2a2a" />
      <Led p={[0, 0.47, 0]} />
    </group>
  );
}

function WeatherStation({ p }: { p: V3 }) {
  const cups = useRef<THREE.Group>(null);
  useFrame((_, dt) => cups.current && (cups.current.rotation.y += dt * 4));
  return (
    <group position={p}>
      <mesh position={[0, 0.9, 0]}>
        <cylinderGeometry args={[0.025, 0.03, 1.8, 6]} />
        <meshStandardMaterial color="#bbb" metalness={0.6} />
      </mesh>
      <Box p={[0, 1.2, 0.08]} s={[0.18, 0.22, 0.1]} color="#f2f2ec" />
      <group ref={cups} position={[0, 1.85, 0]}>
        {[0, 1, 2].map((i) => (
          <group key={i} rotation={[0, (i * Math.PI * 2) / 3, 0]}>
            <Box p={[0.12, 0, 0]} s={[0.24, 0.015, 0.015]} color="#888" />
            <mesh position={[0.24, 0, 0]}>
              <sphereGeometry args={[0.04, 8, 6, 0, Math.PI]} />
              <meshStandardMaterial color="#e2402f" side={THREE.DoubleSide} />
            </mesh>
          </group>
        ))}
      </group>
      <mesh position={[0, 1.45, -0.1]} rotation={[-0.6, 0, 0]}>
        <boxGeometry args={[0.35, 0.02, 0.25]} />
        <meshStandardMaterial color="#1f3a6b" metalness={0.6} roughness={0.2} />
      </mesh>
    </group>
  );
}

export function SmartGarden() {
  const beds = [
    [9.6, 6.9],
    [11.4, 6.9],
    [9.6, 8.1],
    [11.4, 8.1],
  ];
  return (
    <group>
      {beds.map(([bx, bz], i) => (
        <group key={i} position={[bx, SIDEWALK, bz]}>
          <Box p={[0, 0.15, 0]} s={[1.4, 0.3, 0.8]} color="#7a4a2a" />
          <Box p={[0, 0.31, 0]} s={[1.3, 0.04, 0.7]} color="#4a3020" shadow={false} />
          {[-0.45, -0.15, 0.15, 0.45].map((px) => (
            <Bush key={px} p={[px, 0.3, 0]} s={0.5} color={i % 2 ? '#5fae4a' : '#76b84f'} />
          ))}
          <SoilSensor p={[0.62, 0.3, 0.3]} />
        </group>
      ))}
      <WeatherStation p={[12.3, SIDEWALK, 5.6]} />
      <mesh position={[12.3, SIDEWALK + 0.45, 7.5]} castShadow>
        <cylinderGeometry args={[0.32, 0.32, 0.9, 16]} />
        <meshStandardMaterial color="#3d6fd8" roughness={0.5} />
      </mesh>
      <Box p={[11.5, SIDEWALK + 0.32, 7.5]} s={[1.3, 0.04, 0.04]} color="#ddd" />
    </group>
  );
}

/* ═════════════════ SIGNAL TOWER (Contact) — the red-white BTS tower every Indonesian knows ═════════════════ */

export function SignalTower() {
  const lang = useLang();
  const beacon = useRef<THREE.MeshStandardMaterial>(null);
  const waves = useRef<THREE.Group>(null);
  useFrame((st) => {
    const t = st.clock.elapsedTime;
    if (beacon.current) beacon.current.emissiveIntensity = Math.sin(t * 3) > 0.3 ? 4 : 0.2;
    if (waves.current)
      waves.current.children.forEach((c, i) => {
        const k = (t * 0.6 + i / 3) % 1;
        c.scale.setScalar(0.4 + k * 1.6);
        ((c as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = (1 - k) * 0.45;
      });
  });

  const x = 11.0, z = 3.6, H = 7.2, segs = 6;
  const y0 = SIDEWALK;
  const legsAt = (y: number) => 0.6 - (y / H) * 0.42;

  return (
    <group>
      <group position={[x, y0, z]}>
        {[
          [1, 1],
          [1, -1],
          [-1, 1],
          [-1, -1],
        ].map(([sx, sz]) => {
          const a = new THREE.Vector3(sx * legsAt(0), 0, sz * legsAt(0));
          const b = new THREE.Vector3(sx * legsAt(H), H, sz * legsAt(H));
          const mid = a.clone().add(b).multiplyScalar(0.5);
          const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
          return (
            <mesh key={`${sx}${sz}`} position={mid} quaternion={q} castShadow>
              <cylinderGeometry args={[0.035, 0.045, a.distanceTo(b), 6]} />
              <meshStandardMaterial color="#d9d9d4" metalness={0.5} roughness={0.4} />
            </mesh>
          );
        })}
        {Array.from({ length: segs }, (_, i) => {
          const y = ((i + 0.5) * H) / segs;
          const hw = legsAt(y);
          const color = i % 2 ? '#f2f2ec' : '#e2402f';
          return (
            <group key={i} position={[0, y, 0]}>
              {[
                [0, hw, 0],
                [0, -hw, 0],
                [hw, 0, Math.PI / 2],
                [-hw, 0, Math.PI / 2],
              ].map(([px, pz, ry], k) => (
                <group key={k} position={[px, 0, pz]} rotation={[0, ry, 0]}>
                  {[0.9, -0.9].map((rz) => (
                    <mesh key={rz} rotation={[0, 0, rz]}>
                      <cylinderGeometry args={[0.015, 0.015, hw * 2.4, 4]} />
                      <meshStandardMaterial color={color} />
                    </mesh>
                  ))}
                </group>
              ))}
              {[
                [0, hw, hw * 2, 0.04],
                [0, -hw, hw * 2, 0.04],
                [hw, 0, 0.04, hw * 2],
                [-hw, 0, 0.04, hw * 2],
              ].map(([bx, bz, sx, sz], k) => (
                <Box key={`r${k}`} p={[bx, -H / segs / 2, bz]} s={[sx, 0.05, sz]} color={color} />
              ))}
            </group>
          );
        })}
        {[0, 1, 2].map((i) => (
          <group key={i} rotation={[0, (i * Math.PI * 2) / 3, 0]}>
            <Box p={[0, H - 0.7, 0.28]} s={[0.16, 0.7, 0.06]} color="#f2f2ec" />
          </group>
        ))}
        <group position={[0.3, H - 2.2, 0.3]} rotation={[0, Math.PI / 4, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.28, 0.2, 0.1, 18]} />
            <meshStandardMaterial color="#f2f2ec" />
          </mesh>
        </group>
        <mesh position={[0, H + 0.6, 0]}>
          <cylinderGeometry args={[0.02, 0.03, 1.2, 6]} />
          <meshStandardMaterial color="#d9d9d4" />
        </mesh>
        <mesh position={[0, H + 1.22, 0]}>
          <sphereGeometry args={[0.08, 10, 10]} />
          <meshStandardMaterial ref={beacon} color="#ff3b30" emissive="#ff2a1f" emissiveIntensity={2} toneMapped={false} />
        </mesh>
        <group ref={waves} position={[0, H + 0.4, 0]}>
          {[0, 1, 2].map((i) => (
            <mesh key={i} rotation={[-Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.6, 0.015, 6, 40]} />
              <meshBasicMaterial color="#ffffff" transparent opacity={0.4} />
            </mesh>
          ))}
        </group>
      </group>
      <group position={[x - 0.1, y0, z - 1.8]}>
        <Box p={[0, 0.55, 0]} s={[1.4, 1.1, 0.9]} color="#e9ecef" />
        <Box p={[0, 1.13, 0]} s={[1.5, 0.06, 1.0]} color="#9aa3ad" />
        <ACUnit p={[0.82, 0.55, 0]} r={[0, Math.PI / 2, 0]} />
        <Neon p={[-0.4, 0.8, 0.455]} s={[0.12, 0.03, 0.01]} color="#46e08a" k={0.6} />
      </group>
      {Array.from({ length: 9 }, (_, i) => (
        <Box key={i} p={[x - 1.6 + i * 0.4, y0 + 0.4, z + 1.2]} s={[0.04, 0.8, 0.04]} color="#7a7d80" />
      ))}
      <Box p={[x, y0 + 0.75, z + 1.2]} s={[3.2, 0.03, 0.03]} color="#7a7d80" />
      <Box p={[x, y0 + 0.4, z + 1.2]} s={[3.2, 0.02, 0.02]} color="#7a7d80" />
      <PostBox p={[x - 2.0, y0, z - 0.6]} />
      <Sign p={[x - 2.0, y0 + 1.95, z - 0.6]} w={1.0} h={0.28} text={lang === 'id' ? 'KONTAK' : 'CONTACT'} style={{ bg: '#e2402f', fg: '#ffffff', font: 120 }} />
    </group>
  );
}

/* ═════════════════ GRAND MOSQUE (SW, west) — inspired by Baiturrahman's black domes ═════════════════ */

function Dome({ p, r, drum = 0.25 }: { p: V3; r: number; drum?: number }) {
  return (
    <group position={p}>
      <mesh position={[0, drum / 2, 0]} castShadow>
        <cylinderGeometry args={[r * 0.92, r * 0.92, drum, 24]} />
        <meshStandardMaterial color="#f7f5ef" roughness={0.7} />
      </mesh>
      <mesh position={[0, drum, 0]} scale={[1, 1.25, 1]} castShadow>
        <sphereGeometry args={[r, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#202024" roughness={0.45} metalness={0.2} />
      </mesh>
      <mesh position={[0, drum + r * 1.25 + 0.08, 0]}>
        <cylinderGeometry args={[0.012, 0.02, 0.18, 6]} />
        <meshStandardMaterial color="#d4a63a" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[0, drum + r * 1.25 + 0.2, 0]}>
        <sphereGeometry args={[0.03, 8, 8]} />
        <meshStandardMaterial color="#d4a63a" metalness={0.7} roughness={0.3} />
      </mesh>
    </group>
  );
}

function ArchRow({ p, n, span, h = 0.6 }: { p: V3; n: number; span: number; h?: number }) {
  const arch = useMemo(() => new THREE.CircleGeometry(0.15, 16, 0, Math.PI), []);
  const step = span / n;
  return (
    <group position={p}>
      {Array.from({ length: n }, (_, i) => {
        const x = -span / 2 + step * (i + 0.5);
        return (
          <group key={i} position={[x, 0, 0]}>
            <mesh position={[0, h / 2 - 0.08, 0]}>
              <planeGeometry args={[0.3, h - 0.16]} />
              <meshStandardMaterial color="#3a3530" />
            </mesh>
            <mesh geometry={arch} position={[0, h - 0.16, 0]}>
              <meshStandardMaterial color="#3a3530" />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

function Umbrella({ p, open = 1 }: { p: V3; open?: number }) {
  return (
    <group position={p}>
      <mesh position={[0, 1.0, 0]}>
        <cylinderGeometry args={[0.05, 0.06, 2.0, 8]} />
        <meshStandardMaterial color="#f7f5ef" />
      </mesh>
      <mesh position={[0, 2.05, 0]} scale={[open, 1, open]} castShadow>
        <coneGeometry args={[0.85, 0.3, 8, 1, true]} />
        <meshStandardMaterial color="#f7f5ef" side={THREE.DoubleSide} roughness={0.8} />
      </mesh>
    </group>
  );
}

export function Mosque() {
  const x = -9.6, z = 4.1, y0 = SIDEWALK;
  return (
    <group>
      <Grass p={[x, y0 + 0.006, z + 1.0]} s={[4.6, 4.2]} color="#8fc062" />
      <group position={[x, y0, z]}>
        <Box p={[0, 0.1, 0]} s={[4.0, 0.2, 2.9]} color="#e9e4d8" />
        <Box p={[0, 0.85, 0]} s={[3.3, 1.3, 2.3]} color="#f7f5ef" rough={0.75} />
        <ArchRow p={[0, 0.25, 1.156]} n={7} span={3.1} h={0.85} />
        <group position={[0, 0.25, -1.156]} rotation={[0, Math.PI, 0]}>
          <ArchRow p={[0, 0, 0]} n={7} span={3.1} h={0.85} />
        </group>
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 1.656, 0.25, 0]} rotation={[0, s * Math.PI / 2, 0]}>
            <ArchRow p={[0, 0, 0]} n={5} span={2.1} h={0.85} />
          </group>
        ))}
        <Box p={[0, 1.55, 0]} s={[3.45, 0.1, 2.45]} color="#e9e4d8" />
        {/* front porch */}
        <Box p={[0, 0.75, 1.4]} s={[1.1, 1.1, 0.5]} color="#f7f5ef" />
        <ArchRow p={[0, 0.25, 1.656]} n={1} span={0.6} h={0.85} />
        <Dome p={[0, 1.3, 1.4]} r={0.3} drum={0.08} />
        {/* the big black domes */}
        <Dome p={[0, 1.6, -0.1]} r={0.72} drum={0.35} />
        {[
          [-1.2, -0.75],
          [1.2, -0.75],
          [-1.2, 0.75],
          [1.2, 0.75],
        ].map(([dx, dz]) => (
          <Dome key={`${dx}${dz}`} p={[dx, 1.6, dz]} r={0.34} drum={0.15} />
        ))}
        {/* minaret */}
        <group position={[-1.95, 0.2, -0.75]}>
          <Box p={[0, 1.6, 0]} s={[0.42, 3.2, 0.42]} color="#f7f5ef" rough={0.75} />
          {[1.2, 2.3].map((y) => (
            <Box key={y} p={[0, y, 0]} s={[0.55, 0.08, 0.55]} color="#e9e4d8" />
          ))}
          <Box p={[0, 3.3, 0]} s={[0.36, 0.2, 0.36]} color="#f7f5ef" />
          <Dome p={[0, 3.4, 0]} r={0.2} drum={0.05} />
        </group>
      </group>
      {/* reflecting pool, giant umbrellas, palms */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[x, y0 + 0.02, z + 2.75]}>
        <planeGeometry args={[2.2, 1.3]} />
        <meshStandardMaterial color="#4f9cc6" metalness={0.3} roughness={0.08} />
      </mesh>
      <Box p={[x, y0 + 0.03, z + 2.75]} s={[2.4, 0.04, 1.5]} color="#e9e4d8" shadow={false} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[x, y0 + 0.055, z + 2.75]}>
        <planeGeometry args={[2.2, 1.3]} />
        <meshStandardMaterial color="#5aa6cf" metalness={0.3} roughness={0.05} />
      </mesh>
      <Umbrella p={[x - 1.9, y0, z + 2.6]} />
      <Umbrella p={[x + 1.9, y0, z + 2.6]} />
      <Palm p={[x + 1.9, y0, z - 1.0]} s={0.75} lean={-0.12} />
    </group>
  );
}
