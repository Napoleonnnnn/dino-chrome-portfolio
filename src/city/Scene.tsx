import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Html, OrbitControls, RoundedBox } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { SPOTS, useCity, type SpotId } from './store';
import { PLACES } from './content';
import { asphaltTexture, busSideTexture, paverTexture, signTexture, stripeTexture } from './textures';
import { Billboard, FruitStall, Grate, Person, RoadArrow, RoadSign, StreetSign, Walker } from './street';
import { Box } from './parts';
import { NeonDriver } from './tech';
import { LOW_END } from './quality';
import { Angkot, Bench, Cable, Gerobak, PottedPlant, Scooter, StreetLamp, Tree, UtilityPole } from './parts';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import { AILab, Bengkel, Bin, Campus, Cat, Crate, Laundry, Mosque, Museum, SIDEWALK, SignalTower, SmartGarden, Warkop } from './buildings';

type V3 = [number, number, number];
/* One city block wrapped by a ring road. */
const BX = 7.0; // block spans x ∈ [-BX, BX]
const BZ0 = -5.0, BZ1 = 2.6; // block spans z ∈ [BZ0, BZ1]
const RW = 1.5; // road width
const SW = 0.8; // outer pavement (sides/back)
const SF = 0.85; // outer pavement at the front, wider: that's where street life is
const W = 2 * (BX + RW + SW);
const Z0 = BZ0 - RW - SW, Z1 = BZ1 + RW + SF;
const D = Z1 - Z0;
const CZ = (Z0 + Z1) / 2;
const FRONT = BZ1 + RW + SF / 2; // middle of the front pavement
const ZEBRA_X = -0.85;
const LANE = 0.37; // lane offset from the road's centre line

function repeatTex(base: THREE.Texture, x: number, y: number) {
  const t = base.clone();
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(x, y);
  t.needsUpdate = true;
  return t;
}

/* ───────────── hotspot wrapper ───────────── */

function Hotspot({ id, labelAt, children }: { id: SpotId; labelAt: V3; children: React.ReactNode }) {
  const g = useRef<THREE.Group>(null);
  const hovered = useCity((s) => s.hovered === id);
  const selected = useCity((s) => s.selected === id);
  const lang = useCity((s) => s.lang);
  const { hover, select } = useCity.getState();

  useFrame((_, dt) => {
    if (g.current) g.current.position.y = THREE.MathUtils.damp(g.current.position.y, hovered ? 0.07 : 0, 10, dt);
  });

  return (
    <group
      ref={g}
      onPointerOver={(e) => {
        e.stopPropagation();
        hover(id);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        if (useCity.getState().hovered === id) hover(null);
        document.body.style.cursor = '';
      }}
      onClick={(e) => {
        e.stopPropagation();
        select(id);
      }}
    >
      {children}
      {(hovered || selected) && (
        <Html position={labelAt} center zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
          <div className="whitespace-nowrap rounded-full bg-[#1f1d1b]/85 px-3 py-1 text-xs font-semibold text-[#fff7ea] shadow-lg backdrop-blur">
            {PLACES[id].name[lang]} <span className="opacity-60">· {PLACES[id].section[lang]}</span>
          </div>
        </Html>
      )}
    </group>
  );
}

/* ───────────── ground: slab, roads, sidewalks ───────────── */

function Paved({ x0, x1, z0, z1 }: { x0: number; x1: number; z0: number; z1: number }) {
  const w = x1 - x0, d = z1 - z0;
  const map = useMemo(() => repeatTex(paverTexture(), Math.max(1, w / 1.5), Math.max(1, d / 1.5)), [w, d]);
  return (
    <mesh position={[(x0 + x1) / 2, SIDEWALK / 2, (z0 + z1) / 2]} receiveShadow>
      <boxGeometry args={[w, SIDEWALK, d]} />
      <meshStandardMaterial map={map} roughness={0.9} />
    </mesh>
  );
}

/** Kerb; `striped` gives the black-and-white paint Indonesian kerbs wear near junctions. */
function Curb({ x0, x1, z0, z1, striped = false }: { x0: number; x1: number; z0: number; z1: number; striped?: boolean }) {
  const len = Math.max(x1 - x0, z1 - z0);
  const along = x1 - x0 >= z1 - z0;
  const map = useMemo(() => {
    if (!striped) return undefined;
    const t = repeatTex(stripeTexture('#f2f2ec', '#26262a'), len / 2.4, 1);
    if (!along) t.rotation = Math.PI / 2;
    return t;
  }, [striped, len, along]);
  return <Box p={[(x0 + x1) / 2, SIDEWALK / 2 + 0.01, (z0 + z1) / 2]} s={[x1 - x0 + 0.016, SIDEWALK + 0.02, z1 - z0 + 0.016]} color={striped ? '#ffffff' : '#a9a59c'} map={map} />;
}

function Ground() {
  const asphalt = useMemo(() => repeatTex(asphaltTexture(), 5, 4), []);
  const e = 0.05; // inset from the slab edge
  const ox = W / 2 - e;
  const rc = RW / 2; // centre line distance from the block edge
  const dashes: V3[] = [];
  for (let x = -BX + 0.5; x <= BX - 0.4; x += 1.0) {
    if (Math.abs(x - ZEBRA_X) > 0.9) dashes.push([x, BZ1 + rc, 0]);
    dashes.push([x, BZ0 - rc, 0]);
  }
  for (let z = BZ0 + 0.5; z <= BZ1 - 0.4; z += 1.0) {
    dashes.push([BX + rc, z, 1]);
    dashes.push([-BX - rc, z, 1]);
  }
  return (
    <group>
      <RoundedBox args={[W, 1.0, D]} radius={0.15} position={[0, -0.51, CZ]} receiveShadow>
        <meshStandardMaterial color="#3a2f27" roughness={0.9} />
      </RoundedBox>
      <Box p={[0, -0.07, CZ]} s={[W - 0.1, 0.14, D - 0.1]} color="#6f5a46" />
      {/* the ring road */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, CZ]} receiveShadow>
        <planeGeometry args={[W - 0.1, D - 0.1]} />
        <meshStandardMaterial map={asphalt} roughness={0.95} />
      </mesh>
      {/* the block */}
      <Paved x0={-BX} x1={BX} z0={BZ0} z1={BZ1} />
      <Curb x0={-BX} x1={BX} z0={BZ1 - 0.12} z1={BZ1} striped />
      <Curb x0={-BX} x1={BX} z0={BZ0} z1={BZ0 + 0.12} striped />
      <Curb x0={-BX} x1={-BX + 0.12} z0={BZ0} z1={BZ1} striped />
      <Curb x0={BX - 0.12} x1={BX} z0={BZ0} z1={BZ1} striped />
      {/* outer pavements */}
      <Paved x0={-ox} x1={ox} z0={BZ1 + RW} z1={Z1 - e} />
      <Paved x0={-ox} x1={ox} z0={Z0 + e} z1={BZ0 - RW} />
      <Paved x0={-ox} x1={-BX - RW} z0={BZ0 - RW} z1={BZ1 + RW} />
      <Paved x0={BX + RW} x1={ox} z0={BZ0 - RW} z1={BZ1 + RW} />
      <Curb x0={-BX - RW} x1={BX + RW} z0={BZ1 + RW} z1={BZ1 + RW + 0.12} />
      <Curb x0={-BX - RW} x1={BX + RW} z0={BZ0 - RW - 0.12} z1={BZ0 - RW} />
      <Curb x0={-BX - RW - 0.12} x1={-BX - RW} z0={BZ0 - RW} z1={BZ1 + RW} />
      <Curb x0={BX + RW} x1={BX + RW + 0.12} z0={BZ0 - RW} z1={BZ1 + RW} />
      {/* lane dashes, zebra crossings, manholes */}
      {dashes.map(([a, b, vert]) => (
        <Box key={`${a}:${b}:${vert}`} p={[a, 0.02, b]} s={vert ? [0.06, 0.01, 0.55] : [0.55, 0.01, 0.06]} color="#f2efe6" shadow={false} />
      ))}
      {Array.from({ length: 4 }, (_, i) => (
        <Box key={`z${i}`} p={[ZEBRA_X, 0.022, BZ1 + 0.2 + i * 0.37]} s={[0.9, 0.01, 0.2]} color="#f2efe6" shadow={false} />
      ))}
      {Array.from({ length: 4 }, (_, i) => (
        <Box key={`zb${i}`} p={[1.2, 0.022, BZ0 - 0.2 - i * 0.37]} s={[0.9, 0.01, 0.2]} color="#f2efe6" shadow={false} />
      ))}
      {[
        [-4.2, BZ1 + 0.4],
        [3.6, BZ1 + 1.1],
        [BX + 0.5, -2.0],
      ].map(([x, z]) => (
        <mesh key={`${x}${z}`} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.03, z]}>
          <circleGeometry args={[0.2, 20]} />
          <meshStandardMaterial color="#55575c" metalness={0.5} roughness={0.6} />
        </mesh>
      ))}
    </group>
  );
}

/** Re-places a building that was modelled at `from` (x,z) to `to`, optionally rotated and scaled. */
function Place({ from, to, s = 1, r = 0, children }: { from: [number, number]; to: [number, number]; s?: number; r?: number; children: React.ReactNode }) {
  return (
    // lift so the model's own pavement level (SIDEWALK) still lands on the pavement after scaling,
    // otherwise plazas and floors sink into the paving and z-fight with it
    <group position={[to[0], SIDEWALK * (1 - s), to[1]]} rotation={[0, r, 0]} scale={s}>
      <group position={[-from[0], 0, -from[1]]}>{children}</group>
    </group>
  );
}

/* ───────────── traffic ───────────── */

function TrafficLight({ p, r, phase }: { p: V3; r: number; phase: number }) {
  const mats = useMemo(
    () => ['#ff3b30', '#ffcc00', '#34c759'].map((c) => new THREE.MeshStandardMaterial({ color: '#333', emissive: c, emissiveIntensity: 0 })),
    [],
  );
  useFrame((st) => {
    const t = (st.clock.elapsedTime + phase) % 10;
    const on = t < 4.5 ? 2 : t < 5.5 ? 1 : 0; // green → yellow → red
    mats.forEach((m, i) => {
      m.emissiveIntensity = i === on ? 2.5 : 0.05;
      m.color.set(i === on ? m.emissive : '#333');
    });
  });
  return (
    <group position={p} rotation={[0, r, 0]}>
      <mesh position={[0, 1.2, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.05, 2.4, 8]} />
        <meshStandardMaterial color="#3b3f45" metalness={0.5} />
      </mesh>
      <Box p={[0, 2.25, 0.1]} s={[0.22, 0.6, 0.16]} color="#2a2a2a" />
      {mats.map((m, i) => (
        <mesh key={i} position={[0, 2.45 - i * 0.19, 0.185]} material={m}>
          <circleGeometry args={[0.06, 14]} />
        </mesh>
      ))}
    </group>
  );
}

function Car({ color }: { color: string }) {
  return (
    <group>
      <RoundedBox args={[1.5, 0.42, 0.78]} radius={0.12} position={[0, 0.36, 0]} castShadow>
        <meshStandardMaterial color={color} roughness={0.3} metalness={0.3} />
      </RoundedBox>
      <RoundedBox args={[0.82, 0.36, 0.7]} radius={0.12} position={[-0.1, 0.7, 0]} castShadow>
        <meshStandardMaterial color="#26323d" roughness={0.15} metalness={0.4} />
      </RoundedBox>
      {[-0.48, 0.48].flatMap((x) =>
        [0.34, -0.34].map((z) => (
          <mesh key={`${x}${z}`} position={[x, 0.17, z]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.16, 0.16, 0.12, 14]} />
            <meshStandardMaterial color="#1e1e20" />
          </mesh>
        )),
      )}
    </group>
  );
}

/** Becak motor Aceh: a motorbike with a covered sidecar. Faces +x. */
function Becak({ color = '#c8352b' }: { color?: string }) {
  return (
    <group>
      {/* motorbike */}
      <group position={[0, 0, -0.32]}>
        <Box p={[0, 0.32, 0]} s={[0.8, 0.14, 0.14]} color="#2a2a2a" />
        <Box p={[0.2, 0.42, 0]} s={[0.3, 0.12, 0.16]} color="#c9ccd1" metal={0.5} />
        <Box p={[-0.15, 0.48, 0]} s={[0.35, 0.06, 0.18]} color="#1d1d1d" />
        <Box p={[0.42, 0.6, 0]} s={[0.04, 0.3, 0.04]} color="#555" />
        <Box p={[0.42, 0.75, 0]} s={[0.04, 0.04, 0.4]} color="#555" />
        {[-0.35, 0.4].map((x) => (
          <mesh key={x} position={[x, 0.17, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.16, 0.16, 0.06, 14]} />
            <meshStandardMaterial color="#1e1e20" />
          </mesh>
        ))}
        {/* rider */}
        <mesh position={[-0.1, 0.75, 0]} castShadow>
          <capsuleGeometry args={[0.1, 0.25, 4, 8]} />
          <meshStandardMaterial color="#3d6fd8" />
        </mesh>
        <mesh position={[-0.08, 1.05, 0]}>
          <sphereGeometry args={[0.1, 10, 10]} />
          <meshStandardMaterial color="#f2f2ec" />
        </mesh>
      </group>
      {/* covered sidecar */}
      <group position={[0.05, 0, 0.18]}>
        <Box p={[0, 0.35, 0]} s={[0.9, 0.3, 0.62]} color={color} rough={0.5} />
        <Box p={[-0.1, 0.55, 0]} s={[0.5, 0.08, 0.5]} color="#e9dcc3" />
        <Box p={[0.05, 0.95, 0]} s={[0.85, 0.05, 0.66]} color={color} rough={0.5} />
        {[
          [-0.38, -0.28],
          [-0.38, 0.28],
          [0.4, 0.28],
        ].map(([x, z]) => (
          <Box key={`${x}${z}`} p={[x, 0.72, z]} s={[0.03, 0.42, 0.03]} color="#d9d9d4" />
        ))}
        <mesh position={[0, 0.15, 0.25]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.14, 0.14, 0.06, 14]} />
          <meshStandardMaterial color="#1e1e20" />
        </mesh>
      </group>
    </group>
  );
}

/** Red-white triangle flags strung across a street, Agustusan style. */
function Bunting({ from, to, n = 14, sag = 0.35 }: { from: V3; to: V3; n?: number; sag?: number }) {
  const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to);
  const tri = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.09, 0);
    s.lineTo(0.09, 0);
    s.lineTo(0, -0.2);
    s.lineTo(-0.09, 0);
    return new THREE.ShapeGeometry(s);
  }, []);
  const yaw = Math.atan2(-(b.z - a.z), b.x - a.x);
  return (
    <group>
      <Cable from={from} to={to} sag={sag} r={0.008} color="#555" />
      {Array.from({ length: n }, (_, i) => {
        const t = (i + 0.5) / n;
        const p = a.clone().lerp(b, t);
        p.y -= Math.sin(t * Math.PI) * sag;
        return (
          <mesh key={i} geometry={tri} position={p} rotation={[0, yaw, 0]}>
            <meshStandardMaterial color={i % 2 ? '#f7f5ef' : '#d7262e'} side={THREE.DoubleSide} />
          </mesh>
        );
      })}
    </group>
  );
}

/** Vehicle looping along an axis, shrinking in/out at the diorama edges. */
/**
 * Point on the ring road's lane at distance t, going round the block: along the front towards +x,
 * then up the right side, back along the rear, and down the left. Corner centres sit on the block corners.
 */
function ringPoint(t: number, R: number, out: { x: number; z: number; yaw: number }) {
  const sx = 2 * BX, sz = BZ1 - BZ0, arc = (Math.PI / 2) * R;
  const L = 2 * sx + 2 * sz + 4 * arc;
  t = ((t % L) + L) % L;
  const segs: [number, (u: number) => [number, number, number]][] = [
    [sx, (u) => [-BX + u, BZ1 + R, Math.PI / 2]],
    [arc, (u) => [BX, BZ1, Math.PI / 2 - u / R]],
    [sz, (u) => [BX + R, BZ1 - u, 0]],
    [arc, (u) => [BX, BZ0, -u / R]],
    [sx, (u) => [BX - u, BZ0 - R, -Math.PI / 2]],
    [arc, (u) => [-BX, BZ0, -Math.PI / 2 - u / R]],
    [sz, (u) => [-BX - R, BZ0 + u, -Math.PI]],
    [arc, (u) => [-BX, BZ1, -Math.PI - u / R]],
  ];
  for (let k = 0; k < segs.length; k++) {
    const [len, f] = segs[k];
    if (t <= len || k === segs.length - 1) {
      const [a, b, th] = f(Math.min(t, len));
      const onArc = k % 2 === 1;
      out.x = onArc ? a + R * Math.cos(th) : a;
      out.z = onArc ? b + R * Math.sin(th) : b;
      // heading (sinθ, -cosθ); yaw so that a model facing +x points that way
      out.yaw = Math.atan2(Math.cos(th), Math.sin(th));
      return L;
    }
    t -= len;
  }
  return L;
}

/** Drives its children round the block. dir 1 keeps left on the inner lane; dir -1 is the other way round on the outer lane. */
function Loop({ dir, speed, offset, s = 0.85, children }: { dir: 1 | -1; speed: number; offset: number; s?: number; children: React.ReactNode }) {
  const g = useRef<THREE.Group>(null);
  const t = useRef(offset);
  const p = useMemo(() => ({ x: 0, z: 0, yaw: 0 }), []);
  const R = RW / 2 + (dir === 1 ? -LANE : LANE);
  useFrame((_, rawDt) => {
    t.current += speed * Math.min(rawDt, 1 / 30);
    const d = dir === 1 ? t.current : -t.current;
    ringPoint(d, R, p);
    if (!g.current) return;
    g.current.position.set(p.x, 0, p.z);
    g.current.rotation.y = p.yaw + (dir === 1 ? 0 : Math.PI);
  });
  return (
    <group ref={g} scale={s}>
      {children}
    </group>
  );
}

/** Blue Trans Koetaradja-style city bus. Faces +x. */
function CityBus() {
  const side = useMemo(() => busSideTexture(), []);
  const dest = useMemo(() => signTexture('KOETARADJA', { bg: '#141414', fg: '#ffb23a', font: 120 }), []);
  const L = 2.8, Wd = 0.82, H = 0.95;
  return (
    <group>
      <RoundedBox args={[L, H, Wd]} radius={0.09} position={[0, 0.2 + H / 2, 0]} castShadow>
        <meshStandardMaterial color="#1a62c4" roughness={0.35} metalness={0.2} />
      </RoundedBox>
      {/* livery on the lower body, tinted window band above */}
      {[-1, 1].map((sd) => (
        <group key={sd}>
          <mesh position={[-0.1, 0.48, sd * (Wd / 2 + 0.003)]} rotation={[0, sd === 1 ? 0 : Math.PI, 0]}>
            <planeGeometry args={[L - 0.4, 0.5]} />
            <meshStandardMaterial map={side} roughness={0.4} />
          </mesh>
          <Box p={[-0.05, 0.92, sd * (Wd / 2 + 0.004)]} s={[L - 0.3, 0.34, 0.01]} color="#17202b" metal={0.4} rough={0.15} shadow={false} />
          {[-0.9, -0.3, 0.3, 0.9].map((x) => (
            <Box key={x} p={[x, 0.92, sd * (Wd / 2 + 0.008)]} s={[0.03, 0.34, 0.01]} color="#0e1a2a" shadow={false} />
          ))}
        </group>
      ))}
      {/* doors on the kerb side (left) */}
      {[0.85, -0.35].map((x) => (
        <Box key={x} p={[x, 0.62, -(Wd / 2 + 0.006)]} s={[0.34, 0.78, 0.01]} color="#20303f" metal={0.3} shadow={false} />
      ))}
      {/* windscreen, destination board, lights */}
      <Box p={[L / 2 + 0.003, 0.82, 0]} s={[0.01, 0.48, Wd - 0.12]} color="#1f2c3a" metal={0.4} rough={0.1} shadow={false} />
      <mesh position={[L / 2 + 0.008, 1.1, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[Wd - 0.18, 0.1]} />
        <meshBasicMaterial map={dest} toneMapped={false} />
      </mesh>
      {[-0.28, 0.28].map((z) => (
        <Box key={z} p={[L / 2 + 0.005, 0.38, z]} s={[0.01, 0.07, 0.14]} color="#fff6d8" shadow={false} />
      ))}
      <Box p={[-L / 2 - 0.004, 0.85, 0]} s={[0.01, 0.4, Wd - 0.16]} color="#17202b" shadow={false} />
      {[-0.3, 0.3].map((z) => (
        <Box key={z} p={[-L / 2 - 0.006, 0.4, z]} s={[0.01, 0.1, 0.1]} color="#d8322a" shadow={false} />
      ))}
      <Box p={[0.3, 1.2, 0]} s={[1.0, 0.1, 0.6]} color="#d4dbe3" />
      {[-0.85, 0.85].flatMap((x) =>
        [Wd / 2 - 0.05, -(Wd / 2 - 0.05)].map((z) => (
          <mesh key={`${x}${z}`} position={[x, 0.17, z]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.17, 0.17, 0.12, 14]} />
            <meshStandardMaterial color="#1e1e20" />
          </mesh>
        )),
      )}
    </group>
  );
}

/** Online ojek: scooter with a rider in the green jacket and helmet, and a passenger. Faces +x. */
function Ojek({ passenger = true }: { passenger?: boolean }) {
  const green = '#0f9d3a';
  return (
    <group>
      <Scooter p={[0, 0, 0]} color="#e9e9e4" />
      <mesh position={[0.0, 0.66, 0]} castShadow>
        <capsuleGeometry args={[0.09, 0.22, 4, 8]} />
        <meshStandardMaterial color={green} />
      </mesh>
      <mesh position={[0.03, 0.93, 0]}>
        <sphereGeometry args={[0.095, 12, 10]} />
        <meshStandardMaterial color={green} roughness={0.3} />
      </mesh>
      <Box p={[0.11, 0.92, 0]} s={[0.03, 0.06, 0.13]} color="#1b1b1b" shadow={false} />
      {passenger && (
        <group position={[-0.24, 0.02, 0]}>
          <mesh position={[0, 0.64, 0]} castShadow>
            <capsuleGeometry args={[0.085, 0.2, 4, 8]} />
            <meshStandardMaterial color="#e98bb0" />
          </mesh>
          <mesh position={[0, 0.9, 0]}>
            <sphereGeometry args={[0.09, 12, 10]} />
            <meshStandardMaterial color="#2a2a2a" roughness={0.3} />
          </mesh>
        </group>
      )}
    </group>
  );
}

/** Bus stop shelter, with its back to the pavement edge. Faces +z in local space. */
function Halte() {
  const sign = useMemo(() => signTexture('HALTE', { bg: '#1a62c4', fg: '#ffffff', font: 140 }), []);
  return (
    <group>
      <Box p={[0, 0.03, 0]} s={[1.7, 0.06, 0.42]} color="#c9c4b8" />
      {[-0.75, 0.75].map((x) => (
        <Box key={x} p={[x, 0.55, -0.12]} s={[0.05, 1.05, 0.05]} color="#3a3f46" metal={0.5} />
      ))}
      <Box p={[0, 1.1, 0]} s={[1.8, 0.06, 0.5]} color="#1a62c4" />
      <Box p={[0, 0.6, -0.17]} s={[1.5, 0.75, 0.02]} color="#bfd8ea" rough={0.1} />
      <Box p={[0, 0.3, -0.03]} s={[1.3, 0.05, 0.2]} color="#9aa3ad" metal={0.4} />
      <mesh position={[0, 1.22, 0.02]}>
        <planeGeometry args={[0.7, 0.18]} />
        <meshStandardMaterial map={sign} />
      </mesh>
      <Box p={[0, 1.15, 0]} s={[0.72, 0.2, 0.02]} color="#1a62c4" />
    </group>
  );
}

function Drone() {
  const g = useRef<THREE.Group>(null);
  const props = useRef<THREE.Group>(null);
  const a = useMemo(() => new THREE.Vector3(1.06, 3.15, 1.48), []);
  const b = useMemo(() => new THREE.Vector3(5.35, 0.7, -1.7), []);
  const tmp = useMemo(() => new THREE.Vector3(), []);
  useFrame((st, dt) => {
    const t = st.clock.elapsedTime;
    const cycle = 22;
    const u = (t % cycle) / cycle; // 0..1
    // fly a→b, hover, fly b→a, rest
    const k = u < 0.4 ? u / 0.4 : u < 0.5 ? 1 : u < 0.9 ? 1 - (u - 0.5) / 0.4 : 0;
    const e = k * k * (3 - 2 * k);
    tmp.lerpVectors(a, b, e);
    tmp.y += Math.sin(e * Math.PI) * 3.0 + Math.sin(t * 3) * 0.04;
    if (g.current) {
      const prev = g.current.position.clone();
      g.current.position.copy(tmp);
      const dx = tmp.x - prev.x, dz = tmp.z - prev.z;
      if (Math.hypot(dx, dz) > 0.001) g.current.rotation.y = Math.atan2(dx, dz);
    }
    if (props.current) props.current.children.forEach((p) => (p.rotation.y += dt * 40));
  });
  return (
    <group ref={g}>
      <RoundedBox args={[0.34, 0.1, 0.34]} radius={0.04} castShadow>
        <meshStandardMaterial color="#f2f2ec" />
      </RoundedBox>
      <Box p={[0, -0.12, 0]} s={[0.18, 0.14, 0.18]} color="#c79a6b" />
      <group ref={props}>
        {[
          [0.24, 0.24],
          [-0.24, 0.24],
          [0.24, -0.24],
          [-0.24, -0.24],
        ].map(([x, z]) => (
          <group key={`${x}${z}`} position={[x, 0.07, z]}>
            <Box p={[0, 0, 0]} s={[0.26, 0.01, 0.04]} color="#333" shadow={false} />
          </group>
        ))}
      </group>
      <mesh position={[0, 0, 0.18]}>
        <sphereGeometry args={[0.025, 6, 6]} />
        <meshStandardMaterial color="#46e08a" emissive="#46e08a" emissiveIntensity={2} />
      </mesh>
    </group>
  );
}

/* ───────────── lights & camera ───────────── */

function Lighting() {
  const sun = useRef<THREE.DirectionalLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const c = useMemo(() => ({ sun: new THREE.Color('#fff0d8'), moon: new THREE.Color('#8ea6ff') }), []);
  useFrame((_, dt) => {
    const night = useCity.getState().night;
    if (sun.current) {
      sun.current.intensity = THREE.MathUtils.damp(sun.current.intensity, night ? 0.35 : 2.6, 3, dt);
      sun.current.color.lerp(night ? c.moon : c.sun, 1 - Math.exp(-3 * dt));
    }
    if (hemi.current) hemi.current.intensity = THREE.MathUtils.damp(hemi.current.intensity, night ? 0.32 : 1.05, 3, dt);
  });
  return (
    <>
      <hemisphereLight ref={hemi} args={['#e3f0ff', '#d9c2a3', 1.05]} />
      <directionalLight
        ref={sun}
        position={[12, 18, 9]}
        intensity={2.6}
        castShadow
        shadow-mapSize={[1536, 1536]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.045}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={9}
        shadow-camera-bottom={-9}
        shadow-camera-far={50}
      />
    </>
  );
}

export const HOME = { cam: new THREE.Vector3(14.5, 11.0, 14.5), target: new THREE.Vector3(0, 0.9, -0.9) };

function CameraDirector() {
  const { camera, size } = useThree();
  const controls = useThree((s) => s.controls) as OrbitControlsImpl | null;
  const selected = useCity((s) => s.selected);
  const goal = useRef<{ cam: THREE.Vector3; target: THREE.Vector3 } | null>(null);
  const portrait = size.width / size.height < 1;

  useEffect(() => {
    const src = selected ? SPOTS[selected] : null;
    const target = src ? new THREE.Vector3(...src.target) : HOME.target.clone();
    const cam = src ? new THREE.Vector3(...src.cam) : HOME.cam.clone();
    const k = portrait ? (selected ? 1.45 : 2.2) : 1;
    cam.sub(target).multiplyScalar(k).add(target);
    goal.current = { cam, target };
  }, [selected, portrait]);

  useEffect(() => {
    if (!controls) return;
    const stop = () => (goal.current = null);
    controls.addEventListener('start', stop);
    return () => controls.removeEventListener('start', stop);
  }, [controls]);

  // Shift the frustum so the focused place isn't hidden behind the panel.
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    if (selected && !portrait && size.width >= 768) {
      cam.setViewOffset(size.width, size.height, Math.min(440, size.width * 0.4) / 2, 0, size.width, size.height);
    } else if (selected && portrait) {
      cam.setViewOffset(size.width, size.height, 0, size.height * 0.24, size.width, size.height);
    } else cam.clearViewOffset();
    cam.updateProjectionMatrix();
  }, [selected, portrait, size, camera]);

  useFrame((_, dt) => {
    if (!goal.current || !controls) return;
    const a = 1 - Math.exp(-2.4 * dt);
    camera.position.lerp(goal.current.cam, a);
    controls.target.lerp(goal.current.target, a);
    controls.update();
    if (camera.position.distanceTo(goal.current.cam) < 0.02) goal.current = null;
  });
  return null;
}

/* ───────────── scene ───────────── */

export function CityScene() {
  const autoRotate = useCity((s) => s.autoRotate);
  const selected = useCity((s) => s.selected);
  const float = useRef<THREE.Group>(null);
  useFrame((st) => {
    if (float.current) float.current.position.y = Math.sin(st.clock.elapsedTime * 0.5) * 0.06;
  });

  return (
    <>
      <Lighting />
      <OrbitControls
        makeDefault
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        autoRotate={autoRotate && !selected}
        autoRotateSpeed={0.35}
        minDistance={2.5}
        maxDistance={42}
        minPolarAngle={0.25}
        maxPolarAngle={Math.PI / 2 - 0.03}
        target={HOME.target}
      />
      <CameraDirector />

      <group ref={float} onPointerMissed={() => useCity.getState().select(null)}>
        <Ground />

        {/* back row: AI Lab · USK · signal tower + smart garden */}
        <Hotspot id="ai" labelAt={[-4.6, 5.3, -2.9]}>
          <Place from={[-6.6, -5.4]} to={[-4.6, -3.2]} s={0.75} r={Math.PI}>
            <AILab />
          </Place>
        </Hotspot>
        <Hotspot id="journey" labelAt={[0, 4.3, -2.2]}>
          <Place from={[6.9, -4.7]} to={[0, -3.05]} s={0.6} r={Math.PI}>
            <Campus />
          </Place>
        </Hotspot>
        <Hotspot id="contact" labelAt={[5.55, 6.0, -3.3]}>
          <Place from={[11.0, 3.6]} to={[5.55, -3.3]} s={0.68}>
            <SignalTower />
          </Place>
        </Hotspot>

        {/* front row on the street: mosque · warkop · bengkel · museum */}
        <Place from={[-9.6, 4.1]} to={[-5.15, -0.05]} s={0.85}>
          <Mosque />
        </Place>
        <Hotspot id="about" labelAt={[-1.95, 2.75, 1.6]}>
          <Place from={[-4.15, 6.9]} to={[-1.9, 1.2]} s={0.65} r={-Math.PI / 2}>
            <Warkop />
          </Place>
        </Hotspot>
        <Hotspot id="skills" labelAt={[0.3, 2.85, 1.6]}>
          <Place from={[-4.15, 3.4]} to={[0.3, 1.2]} s={0.65} r={-Math.PI / 2}>
            <Bengkel />
          </Place>
        </Hotspot>
        <Hotspot id="iot" labelAt={[4.3, 3.7, 1.2]}>
          <Place from={[6.0, 5.4]} to={[4.3, 0.7]} s={0.75}>
            <Museum />
          </Place>
          <Place from={[10.9, 7.0]} to={[5.4, -1.75]} s={0.5}>
            <SmartGarden />
          </Place>
        </Hotspot>

        <Drone />

        {/* the alley between the two rows */}
        <Cat p={[-1.4, SIDEWALK, -0.75]} r={0.8} />
        <Bin p={[-3.3, SIDEWALK, -0.85]} />
        <Bin p={[-3.0, SIDEWALK, -0.9]} color="#3d6fd8" />
        <Crate p={[2.0, SIDEWALK, -0.9]} r={0.4} s={0.8} />
        <Scooter p={[-0.3, SIDEWALK, -0.8]} r={Math.PI / 2} color="#e2402f" />
        <Laundry from={[-0.75, 2.0, -0.3]} to={[-1.6, 2.0, -1.15]} n={4} />

        {/* block-side street furniture */}
        <TrafficLight p={[ZEBRA_X - 0.55, SIDEWALK, BZ1 - 0.03]} r={0} phase={0} />
        <TrafficLight p={[ZEBRA_X + 0.55, SIDEWALK, BZ1 + RW + 0.2]} r={Math.PI} phase={5} />
        <StreetLamp p={[1.72, SIDEWALK, BZ1 - 0.15]} r={-Math.PI / 2} />
        <StreetLamp p={[-3.25, SIDEWALK, BZ1 - 0.15]} r={-Math.PI / 2} />
        <StreetLamp p={[6.6, SIDEWALK, BZ1 - 0.15]} r={-Math.PI / 2} />

        {/* far-side pavement: poles and cables, a lamp, a cart, a bench, parked scooters */}
        <UtilityPole p={[-6.3, SIDEWALK, FRONT]} h={4.6} />
        <UtilityPole p={[0.6, SIDEWALK, FRONT]} h={4.8} transformer />
        <UtilityPole p={[6.4, SIDEWALK, FRONT]} h={4.6} />
        {[0, 1, 2].map((i) => (
          <group key={i}>
            <Cable from={[-6.3 + (i - 1) * 0.3, 4.55 - (i % 2) * 0.45, FRONT]} to={[0.6 + (i - 1) * 0.3, 4.75 - (i % 2) * 0.45, FRONT]} sag={0.4 + i * 0.08} />
            <Cable from={[0.6 + (i - 1) * 0.3, 4.75 - (i % 2) * 0.45, FRONT]} to={[6.4 + (i - 1) * 0.3, 4.55 - (i % 2) * 0.45, FRONT]} sag={0.45 + i * 0.08} />
          </group>
        ))}
        <Cable from={[0.6, 4.1, FRONT]} to={[0.3, 2.4, 2.1]} sag={0.25} r={0.01} />
        <Cable from={[6.4, 4.0, FRONT]} to={[4.45, 2.9, 1.9]} sag={0.3} r={0.01} />
        <Cable from={[-6.3, 4.0, FRONT]} to={[-2.4, 2.1, 2.2]} sag={0.35} r={0.01} />
        <Cable from={[-6.3, 4.2, FRONT]} to={[-6.8, 4.3, FRONT + 0.05]} sag={0.03} />
        <Cable from={[6.4, 4.2, FRONT]} to={[6.8, 4.35, FRONT + 0.05]} sag={0.03} />
        <StreetLamp p={[-2.9, SIDEWALK, FRONT]} r={Math.PI / 2} />
        <StreetLamp p={[3.3, SIDEWALK, FRONT]} r={Math.PI / 2} />
        <Bunting from={[-3.25, 2.5, 2.5]} to={[-2.9, 2.5, FRONT]} n={10} sag={0.25} />
        <Bunting from={[1.72, 2.5, 2.5]} to={[3.3, 2.5, FRONT]} n={10} sag={0.25} />
        <group position={[2.1, SIDEWALK, 2.15]} scale={0.8}>
          <Gerobak p={[0, 0, 0]} r={0} />
        </group>
        <Bench p={[2.1, SIDEWALK, FRONT]} r={Math.PI} />
        <Scooter p={[4.2, SIDEWALK, FRONT]} r={0.3} color="#2f6fdf" />
        <Scooter p={[4.75, SIDEWALK, FRONT]} r={0.3} />
        <Tree p={[-4.3, SIDEWALK, FRONT]} s={0.6} />
        <PottedPlant p={[-0.4, SIDEWALK, FRONT]} s={0.8} />
        <Bin p={[1.2, SIDEWALK, FRONT]} color="#e08a2a" />

        {/* round-the-block traffic: one speed per lane so nobody drives through anybody */}
        <Loop dir={1} speed={1.9} offset={0}>
          <CityBus />
        </Loop>
        <Loop dir={1} speed={1.9} offset={8}>
          <Ojek />
        </Loop>
        <Loop dir={1} speed={1.9} offset={15}>
          <Car color="#e2402f" />
        </Loop>
        <Loop dir={1} speed={1.9} offset={24}>
          <Becak />
        </Loop>
        <Loop dir={1} speed={1.9} offset={31} s={0.72}>
          <Angkot color="#f2c230" />
        </Loop>
        <Loop dir={-1} speed={1.6} offset={4}>
          <Car color="#f2f2ec" />
        </Loop>
        <Loop dir={-1} speed={1.6} offset={12}>
          <Ojek passenger={false} />
        </Loop>
        <Loop dir={-1} speed={1.6} offset={20}>
          <Becak color="#2f6fdf" />
        </Loop>
        <Loop dir={-1} speed={1.6} offset={28}>
          <Car color="#3a3f46" />
        </Loop>
        <Loop dir={1} speed={1.9} offset={37.5}>
          <Ojek passenger={false} />
        </Loop>
        <Loop dir={-1} speed={1.6} offset={35} s={0.72}>
          <Angkot color="#2f9fd1" />
        </Loop>
        <Loop dir={-1} speed={1.6} offset={42}>
          <Ojek />
        </Loop>

        {/* painted arrows, drains */}
        <RoadArrow p={[3.5, 0, BZ1 + RW / 2 - LANE]} r={0} />
        <RoadArrow p={[-3.5, 0, BZ1 + RW / 2 + LANE]} r={Math.PI} />
        <RoadArrow p={[-3.0, 0, BZ0 - RW / 2 + LANE]} r={Math.PI} />
        <RoadArrow p={[3.6, 0, BZ0 - RW / 2 - LANE]} r={0} />
        <RoadArrow p={[BX + RW / 2 - LANE, 0, -3.0]} r={Math.PI / 2} />
        <RoadArrow p={[BX + RW / 2 + LANE, 0, 0.2]} r={-Math.PI / 2} />
        <RoadArrow p={[-BX - RW / 2 + LANE, 0, -1.0]} r={-Math.PI / 2} />
        <RoadArrow p={[-BX - RW / 2 - LANE, 0, -3.4]} r={Math.PI / 2} />
        <Grate p={[2.8, 0, BZ1 + 0.12]} />
        <Grate p={[-5.0, 0, BZ1 + 0.12]} />
        <Grate p={[-2.4, 0, BZ0 - 0.12]} />
        <Grate p={[4.2, 0, BZ0 - 0.12]} />
        <Grate p={[BX + 0.12, 0, -0.6]} r={Math.PI / 2} />
        <Grate p={[-BX - 0.12, 0, -2.6]} r={Math.PI / 2} />

        {/* people out and about */}
        <Walker from={[-5.6, SIDEWALK, FRONT + 0.22]} to={[-2.6, SIDEWALK, FRONT + 0.22]} speed={0.4} look={{ top: '#3d6fd8', bottom: '#2a2a2a', head: 'hijab', headColor: '#2f3a55' }} />
        <Walker from={[1.6, SIDEWALK, FRONT + 0.25]} to={[4.0, SIDEWALK, FRONT + 0.25]} speed={0.35} phase={0.6} look={{ top: '#f2f2ec', bottom: '#3a3f46', head: 'peci' }} />
        <Walker from={[-5.2, SIDEWALK, BZ0 - RW - 0.55]} to={[-0.2, SIDEWALK, BZ0 - RW - 0.55]} speed={0.42} phase={0.3} look={{ top: '#e98bb0', bottom: '#4a3a5a', head: 'hijab', headColor: '#c9a2c0' }} />
        <Walker from={[2.4, SIDEWALK, BZ0 - RW - 0.55]} to={[6.2, SIDEWALK, BZ0 - RW - 0.55]} speed={0.38} phase={0.1} look={{ top: '#2f7d4a', bottom: '#1d2733', head: 'hair' }} />
        <Walker from={[-BX - RW - 0.5, SIDEWALK, -5.2]} to={[-BX - RW - 0.5, SIDEWALK, 0.8]} speed={0.36} phase={0.5} look={{ top: '#e9b43a', bottom: '#2a2a2a', head: 'hijab', headColor: '#6a8f5a' }} />
        <Walker from={[BX + RW + 0.28, SIDEWALK, -5.6]} to={[BX + RW + 0.28, SIDEWALK, -2.4]} speed={0.4} phase={0.2} look={{ top: '#b5482a', bottom: '#2a2a2a', head: 'peci' }} />
        <Walker from={[BX + RW + 0.5, SIDEWALK, 0.2]} to={[BX + RW + 0.5, SIDEWALK, 3.6]} speed={0.33} phase={0.8} look={{ top: '#f2f2ec', bottom: '#5a6a7a', head: 'hijab', headColor: '#e9e3d0' }} />
        <Person p={[BX + RW + 0.42, SIDEWALK, -1.55]} r={Math.PI} look={{ top: '#3d6fd8', bottom: '#2a2a2a', head: 'hair' }} />
        <Person p={[BX + RW + 0.42, SIDEWALK, -0.85]} r={Math.PI} look={{ top: '#f2f2ec', bottom: '#3a3f46', head: 'hijab', headColor: '#b5482a' }} />

        {/* corner signs, billboards, a fruit seller, the campus' motorbike row, a parked becak */}
        <StreetSign p={[-BX - RW - 0.5, SIDEWALK, BZ1 + RW + 0.4]} r={0} text="JL. T. NYAK ARIEF" />
        <StreetSign p={[BX + RW + 0.5, SIDEWALK, BZ0 - RW - 0.5]} r={Math.PI} text="JL. SYIAH KUALA" />
        <RoadSign p={[BX + RW + 0.25, SIDEWALK, 0.05]} r={-Math.PI / 2} kind="bus" />
        <RoadSign p={[-BX - RW - 0.25, SIDEWALK, -2.0]} r={Math.PI / 2} />
        <Billboard p={[-BX - RW - 0.45, SIDEWALK, BZ0 - RW - 0.45]} r={-Math.PI * 0.75} text="KOPI GAYO" sub="Asli dataran tinggi Aceh" />
        <Billboard p={[BX + RW + 0.45, SIDEWALK, -3.9]} r={Math.PI / 4} text="SEMOGA BISA S2 KE LN" sub="Aamiin" />
        <FruitStall p={[-4.4, SIDEWALK, BZ0 - RW - 0.42]} />
        {[-2.5, -2.05, -1.6].map((x) => (
          <Scooter key={x} p={[x, SIDEWALK, BZ0 - RW - 0.45]} r={Math.PI / 2 + 0.35} color={x === -2.05 ? '#2f6fdf' : x === -1.6 ? '#1d1d1d' : '#e2402f'} />
        ))}
        <group position={[-BX - RW - 0.42, SIDEWALK, 3.0]} rotation={[0, -Math.PI / 2, 0]} scale={0.85}>
          <Becak color="#2f7d4a" />
        </group>

        {/* the rest of the ring: a bus stop on the right, lamps and trees round the back and left */}
        <group position={[BX + RW + SW / 2 + 0.02, SIDEWALK, -1.2]} rotation={[0, -Math.PI / 2, 0]}>
          <Halte />
        </group>
        <StreetLamp p={[BX + RW + 0.25, SIDEWALK, 1.6]} r={Math.PI} />
        <StreetLamp p={[BX + RW + 0.25, SIDEWALK, -4.2]} r={Math.PI} />
        <StreetLamp p={[-BX - RW - 0.25, SIDEWALK, -0.5]} r={0} />
        <Tree p={[-BX - RW - 0.25, SIDEWALK, -3.4]} s={0.55} />
        <Tree p={[-BX - RW - 0.25, SIDEWALK, 1.8]} s={0.5} />
        <StreetLamp p={[-3.0, SIDEWALK, BZ0 - RW - 0.25]} r={Math.PI / 2} />
        <StreetLamp p={[3.6, SIDEWALK, BZ0 - RW - 0.25]} r={Math.PI / 2} />
        <Tree p={[-0.6, SIDEWALK, BZ0 - RW - 0.25]} s={0.55} />
        <Tree p={[5.8, SIDEWALK, BZ0 - RW - 0.25]} s={0.5} />
        <PottedPlant p={[-5.8, SIDEWALK, BZ0 - RW - 0.25]} s={0.8} />
        <Bin p={[2.4, SIDEWALK, BZ0 - RW - 0.25]} />
      </group>

      <ContactShadows position={[0, -1.3, CZ]} opacity={0.35} scale={24} blur={3} far={5} frames={1} resolution={256} />
      <NeonDriver />
{!LOW_END && (
              <EffectComposer multisampling={4}>
        <Bloom mipmapBlur luminanceThreshold={1} luminanceSmoothing={0.15} intensity={0.5} radius={0.5} />
      </EffectComposer>
      )}
    </>
  );
}
