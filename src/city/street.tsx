import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Box } from './parts';
import { signTexture } from './textures';

type V3 = [number, number, number];

/* ───────────── people ───────────── */

type Look = { top: string; bottom: string; head?: 'hijab' | 'peci' | 'hair'; headColor?: string };

/** Small pedestrian, ~0.72 tall, facing +x. `walk` drives the leg swing. */
function Figure({ look, legs, sit = false }: { look: Look; legs?: React.RefObject<THREE.Group>; sit?: boolean }) {
  const head = look.head ?? 'hair';
  return (
    <group>
      {sit ? (
        [-0.045, 0.045].map((z) => (
          <group key={z}>
            <Box p={[0.08, 0.22, z]} s={[0.18, 0.07, 0.07]} color={look.bottom} />
            <Box p={[0.16, 0.11, z]} s={[0.07, 0.22, 0.07]} color={look.bottom} />
          </group>
        ))
      ) : (
        <group ref={legs}>
          {[-0.045, 0.045].map((z) => (
            <group key={z} position={[0, 0.32, z]}>
              <Box p={[0, -0.16, 0]} s={[0.07, 0.32, 0.07]} color={look.bottom} />
            </group>
          ))}
        </group>
      )}
      <group position={[0, sit ? -0.1 : 0, 0]}>
      <mesh position={[0, 0.47, 0]} castShadow>
        <capsuleGeometry args={[0.085, 0.16, 4, 8]} />
        <meshStandardMaterial color={look.top} roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.67, 0]}>
        <sphereGeometry args={[0.07, 12, 10]} />
        <meshStandardMaterial color="#c99a72" roughness={0.7} />
      </mesh>
      {head === 'hijab' && (
        <>
          <mesh position={[-0.01, 0.68, 0]} scale={[1, 1.05, 1]}>
            <sphereGeometry args={[0.078, 12, 10, Math.PI * 0.35, Math.PI * 1.3]} />
            <meshStandardMaterial color={look.headColor} roughness={0.8} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, 0.57, 0]}>
            <coneGeometry args={[0.12, 0.14, 12, 1, true]} />
            <meshStandardMaterial color={look.headColor} roughness={0.8} side={THREE.DoubleSide} />
          </mesh>
        </>
      )}
      {head === 'peci' && (
        <mesh position={[0, 0.74, 0]}>
          <cylinderGeometry args={[0.062, 0.066, 0.05, 12]} />
          <meshStandardMaterial color="#1b1b1b" />
        </mesh>
      )}
      {head === 'hair' && (
        <mesh position={[-0.01, 0.7, 0]}>
          <sphereGeometry args={[0.072, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#231a14" />
        </mesh>
      )}
      </group>
    </group>
  );
}

export function Person({ p, r = 0, look, sit = false, s = 1 }: { p: V3; r?: number; look: Look; sit?: boolean; s?: number }) {
  return (
    <group position={p} rotation={[0, r, 0]} scale={s}>
      <Figure look={look} sit={sit} />
    </group>
  );
}

/** Pedestrian strolling back and forth between two points on a pavement. */
export function Walker({ from, to, speed = 0.45, phase = 0, look }: { from: V3; to: V3; speed?: number; phase?: number; look: Look }) {
  const g = useRef<THREE.Group>(null);
  const legs = useRef<THREE.Group>(null);
  const a = useMemo(() => new THREE.Vector3(...from), [from]);
  const b = useMemo(() => new THREE.Vector3(...to), [to]);
  const len = a.distanceTo(b);
  const yawAB = Math.atan2(-(b.z - a.z), b.x - a.x);
  useFrame((st) => {
    if (!g.current) return;
    const t = st.clock.elapsedTime * speed + phase * len;
    const u = (t / len) % 2;
    const k = u < 1 ? u : 2 - u;
    g.current.position.lerpVectors(a, b, k);
    g.current.rotation.y = u < 1 ? yawAB : yawAB + Math.PI;
    if (legs.current) {
      const s = Math.sin(st.clock.elapsedTime * speed * 14) * 0.5;
      legs.current.children[0].rotation.z = s;
      legs.current.children[1].rotation.z = -s;
    }
  });
  return (
    <group ref={g}>
      <Figure look={look} legs={legs} />
    </group>
  );
}

/* ───────────── street furniture ───────────── */

/** Blue Indonesian street-name plate on a pole. */
export function StreetSign({ p, r = 0, text }: { p: V3; r?: number; text: string }) {
  const tex = useMemo(() => signTexture(text, { bg: '#1f5fbf', fg: '#ffffff', font: 96, border: '#ffffff' }), [text]);
  return (
    <group position={p} rotation={[0, r, 0]}>
      <Box p={[0, 0.8, 0]} s={[0.04, 1.6, 0.04]} color="#c9ccd1" metal={0.5} />
      {[1, -1].map((sd) => (
        <mesh key={sd} position={[0.38, 1.5, sd * 0.012]} rotation={[0, sd === 1 ? 0 : Math.PI, 0]}>
          <planeGeometry args={[0.76, 0.22]} />
          <meshStandardMaterial map={tex} roughness={0.5} />
        </mesh>
      ))}
      <Box p={[0.38, 1.5, 0]} s={[0.78, 0.24, 0.02]} color="#1f5fbf" shadow={false} />
    </group>
  );
}

/** Round traffic sign (no-parking "P" struck through by default). */
export function RoadSign({ p, r = 0, kind = 'noparking' }: { p: V3; r?: number; kind?: 'noparking' | 'bus' }) {
  return (
    <group position={p} rotation={[0, r, 0]}>
      <Box p={[0, 0.65, 0]} s={[0.035, 1.3, 0.035]} color="#c9ccd1" metal={0.5} />
      <mesh position={[0, 1.32, 0.02]}>
        <circleGeometry args={[0.15, 20]} />
        <meshStandardMaterial color={kind === 'bus' ? '#1f5fbf' : '#d8322a'} />
      </mesh>
      <mesh position={[0, 1.32, 0.025]}>
        <circleGeometry args={[kind === 'bus' ? 0.13 : 0.115, 20]} />
        <meshStandardMaterial color={kind === 'bus' ? '#1f5fbf' : '#1f5fbf'} />
      </mesh>
      {kind === 'noparking' ? (
        <Box p={[0, 1.32, 0.03]} r={[0, 0, Math.PI / 4]} s={[0.26, 0.035, 0.005]} color="#d8322a" shadow={false} />
      ) : (
        <Box p={[0, 1.32, 0.03]} s={[0.15, 0.09, 0.005]} color="#ffffff" shadow={false} />
      )}
    </group>
  );
}

/** Fruit seller: table under a striped umbrella, piles of rambutan, mangoes and oranges. Faces +z. */
export function FruitStall({ p, r = 0 }: { p: V3; r?: number }) {
  const piles: [number, string][] = [
    [-0.32, '#c8352b'],
    [0, '#e9b43a'],
    [0.32, '#8fbf3a'],
  ];
  return (
    <group position={p} rotation={[0, r, 0]}>
      <Box p={[0, 0.38, 0]} s={[1.0, 0.05, 0.5]} color="#8a5a3a" />
      {[-0.45, 0.45].map((x) => (
        <Box key={x} p={[x, 0.18, 0]} s={[0.04, 0.36, 0.45]} color="#6a4430" />
      ))}
      {piles.map(([x, c]) => (
        <group key={x}>
          {Array.from({ length: 6 }, (_, i) => (
            <mesh key={i} position={[x + ((i % 3) - 1) * 0.07, 0.44 + (i > 2 ? 0.05 : 0), (i > 2 ? 0 : 0.05) - 0.02]} castShadow>
              <sphereGeometry args={[0.045, 8, 6]} />
              <meshStandardMaterial color={c} roughness={0.6} />
            </mesh>
          ))}
        </group>
      ))}
      <Box p={[0.6, 0.12, 0.05]} s={[0.26, 0.24, 0.22]} color="#c79a6b" />
      <Box p={[0, 0.85, -0.22]} s={[0.03, 0.95, 0.03]} color="#555" />
      <mesh position={[0, 1.33, -0.05]} castShadow>
        <coneGeometry args={[0.75, 0.25, 8]} />
        <meshStandardMaterial color="#2f7d4a" roughness={0.7} />
      </mesh>
      <Person p={[0, 0, -0.45]} r={-Math.PI / 2} look={{ top: '#b5482a', bottom: '#2a2a2a', head: 'hijab', headColor: '#e9e3d0' }} />
    </group>
  );
}

/** Roadside billboard on two legs. Faces +z. */
export function Billboard({ p, r = 0, text, sub }: { p: V3; r?: number; text: string; sub?: string }) {
  const tex = useMemo(() => signTexture(text, { bg: '#2a1a10', fg: '#f5c26b', sub, font: 120 }), [text, sub]);
  return (
    <group position={p} rotation={[0, r, 0]}>
      {[-0.6, 0.6].map((x) => (
        <Box key={x} p={[x, 1.0, 0]} s={[0.06, 2.0, 0.06]} color="#3a3f46" metal={0.5} />
      ))}
      <Box p={[0, 2.25, -0.04]} s={[1.75, 0.68, 0.06]} color="#3a3f46" />
      <mesh position={[0, 2.25, 0.0]}>
        <planeGeometry args={[1.65, 0.58]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      <Box p={[0, 1.88, 0.12]} s={[1.6, 0.03, 0.22]} color="#3a3f46" metal={0.4} />
    </group>
  );
}

/** White lane arrow painted on the asphalt, pointing along local +x. */
export function RoadArrow({ p, r = 0 }: { p: V3; r?: number }) {
  return (
    <group position={p} rotation={[0, r, 0]}>
      <Box p={[-0.12, 0.02, 0]} s={[0.3, 0.008, 0.06]} color="#f2efe6" shadow={false} />
      <mesh position={[0.08, 0.022, 0]} rotation={[-Math.PI / 2, 0, -Math.PI / 2]}>
        <circleGeometry args={[0.1, 3]} />
        <meshStandardMaterial color="#f2efe6" />
      </mesh>
    </group>
  );
}

/** Storm-drain grate set into the gutter. */
export function Grate({ p, r = 0 }: { p: V3; r?: number }) {
  return (
    <group position={p} rotation={[0, r, 0]}>
      <Box p={[0, 0.016, 0]} s={[0.4, 0.006, 0.16]} color="#3b3d40" metal={0.5} shadow={false} />
      {[-0.12, -0.04, 0.04, 0.12].map((x) => (
        <Box key={x} p={[x, 0.021, 0]} s={[0.03, 0.004, 0.13]} color="#202225" shadow={false} />
      ))}
    </group>
  );
}
