import { useMemo } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { P } from "./palette";

/* ---------- shared helpers ---------- */

/** A remote's on/off code: each button has its own pattern (illustrative, not a real protocol dump). */
export const CODES: Record<string, number[]> = {
  power: [1, 1, 1, 1, 0, 0, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 0, 0],
  volume: [1, 1, 1, 1, 0, 0, 1, 1, 0, 1, 0, 1, 0, 0, 1, 1, 0, 0],
};
/** Is the LED on at time t (s), playing `code` repeatedly at `rate` bits per second? */
export const bitAt = (code: number[], t: number, rate = 12) => code[((Math.floor(t * rate) % code.length) + code.length) % code.length];

/** Radial glow texture (canvas), cached per colour. */
const glowCache = new Map<string, THREE.Texture>();
export const glowTexture = (core: string, edge: string) => {
  const key = core + edge;
  if (!glowCache.has(key)) {
    const c = document.createElement("canvas"); c.width = c.height = 256;
    const ctx = c.getContext("2d")!;
    const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, core); g.addColorStop(0.18, core); g.addColorStop(0.38, edge);
    g.addColorStop(0.7, edge + "33"); g.addColorStop(1, edge + "00");
    ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 256);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    glowCache.set(key, t);
  }
  return glowCache.get(key)!;
};

export const Glow: React.FC<{ position: [number, number, number]; size: number; opacity: number; core?: string; edge?: string }> = ({ position, size, opacity, core = P.glowCore, edge = P.glow }) => {
  const tex = useMemo(() => glowTexture(core, edge), [core, edge]);
  if (opacity <= 0.001) return null;
  return (
    <sprite position={position} scale={[size, size, 1]} renderOrder={10}>
      <spriteMaterial map={tex} transparent opacity={opacity} depthWrite={false} depthTest={false} blending={THREE.AdditiveBlending} toneMapped={false} />
    </sprite>
  );
};

const useRounded = (w: number, h: number, d: number, r: number) => useMemo(() => new RoundedBoxGeometry(w, h, d, 5, r), [w, h, d, r]);

/* ---------- TV remote ---------- */

export const REMOTE_TIP = 1.86; // y of the LED in remote space

/** Remote lying along +y, buttons on +z, infrared LED at the +y tip. */
export const Remote: React.FC<{ press?: number; pressed?: "power" | "volume"; position?: [number, number, number]; rotation?: [number, number, number]; scale?: number }> = ({ press = 0, pressed = "power", position = [0, 0, 0], rotation = [0, 0, 0], scale = 1 }) => {
  const body = useRounded(1.0, 3.6, 0.36, 0.16);
  const btn = (key: string, x: number, y: number, r: number, color: string) => {
    const down = pressed === key ? press : 0;
    return (
      <mesh key={key + x + y} position={[x, y, 0.19 - 0.035 * down]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[r, r, 0.08, 28]} />
        <meshStandardMaterial color={color} roughness={0.55} metalness={0.05} />
      </mesh>
    );
  };
  const nums: React.ReactNode[] = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) nums.push(btn(`n${r}${c}`, (c - 1) * 0.27, -0.25 - r * 0.27, 0.085, P.button));
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh geometry={body}>
        <meshStandardMaterial color={P.plastic} roughness={0.42} metalness={0.15} />
      </mesh>
      {btn("power", 0.28, 1.42, 0.1, "#b8423f")}
      {/* d-pad ring + centre */}
      <mesh position={[0, 0.72, 0.185]}>
        <torusGeometry args={[0.26, 0.07, 14, 40]} />
        <meshStandardMaterial color={P.button} roughness={0.5} />
      </mesh>
      {btn("ok", 0, 0.72, 0.12, "#5b6270")}
      {btn("volume", -0.28, 1.42, 0.1, "#6c7486")}
      {nums}
      {/* infrared LED: dark tinted dome peeking out of the tip */}
      <mesh position={[0, REMOTE_TIP - 0.1, 0]}>
        <sphereGeometry args={[0.11, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshPhysicalMaterial color="#3b1524" roughness={0.15} metalness={0} clearcoat={1} transparent opacity={0.9} />
      </mesh>
      <mesh position={[0, REMOTE_TIP - 0.08, 0]} rotation={[0, 0, 0]}>
        <cylinderGeometry args={[0.13, 0.13, 0.06, 32]} />
        <meshStandardMaterial color="#3b1524" roughness={0.3} />
      </mesh>
    </group>
  );
};

/* ---------- Phone ---------- */

export const PHONE = { w: 2.0, h: 4.1, d: 0.22 };

/** Phone with its screen on +z. `children` are drawn on the screen (local coords, z≈0). */
export const Phone: React.FC<{ position?: [number, number, number]; rotation?: [number, number, number]; scale?: number; children?: React.ReactNode }> = ({ position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, children }) => {
  const body = useRounded(PHONE.w, PHONE.h, PHONE.d, 0.24);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh geometry={body}>
        <meshStandardMaterial color="#1b1e25" roughness={0.3} metalness={0.6} />
      </mesh>
      <mesh position={[0, 0, PHONE.d / 2 + 0.002]}>
        <planeGeometry args={[PHONE.w - 0.14, PHONE.h - 0.14]} />
        <meshBasicMaterial color="#07090e" toneMapped={false} />
      </mesh>
      {/* back camera bump */}
      <mesh position={[-0.5, 1.45, -PHONE.d / 2 - 0.03]}>
        <boxGeometry args={[0.7, 0.7, 0.06]} />
        <meshStandardMaterial color="#22262e" roughness={0.3} metalness={0.5} />
      </mesh>
      <group position={[0, 0, PHONE.d / 2 + 0.006]}>{children}</group>
    </group>
  );
};

/** What the camera app shows: the remote's tip, its LED as a violet glow of strength `glow`. */
export const CameraView: React.FC<{ glow: number; flicker: number }> = ({ glow, flicker }) => {
  const g = glow * flicker;
  return (
    <group>
      <mesh position={[0, 0.05, 0]}>
        <planeGeometry args={[PHONE.w - 0.14, PHONE.h - 0.9]} />
        <meshBasicMaterial color="#141823" toneMapped={false} />
      </mesh>
      {/* the remote as the camera sees it: tip pointing at the lens */}
      <mesh position={[0, -0.45, 0.001]}>
        <planeGeometry args={[0.62, 1.5]} />
        <meshBasicMaterial color="#1f222a" toneMapped={false} />
      </mesh>
      <mesh position={[0, 0.3, 0.001]}>
        <circleGeometry args={[0.31, 40, 0, Math.PI]} />
        <meshBasicMaterial color="#1f222a" toneMapped={false} />
      </mesh>
      <mesh position={[0, 0.38, 0.002]}>
        <circleGeometry args={[0.08, 24]} />
        <meshBasicMaterial color={g > 0.3 ? "#f6eeff" : g > 0.05 ? "#6a4a80" : "#3a2530"} toneMapped={false} />
      </mesh>
      {[0, 1, 2].map((r) => [-1, 0, 1].map((c) => (
        <mesh key={`${r}${c}`} position={[c * 0.16, -0.25 - r * 0.2, 0.002]}>
          <circleGeometry args={[0.045, 16]} />
          <meshBasicMaterial color="#3a3f4c" toneMapped={false} />
        </mesh>
      )))}
      <mesh position={[0, 0.08, 0.002]}>
        <ringGeometry args={[0.07, 0.12, 24]} />
        <meshBasicMaterial color="#3a3f4c" toneMapped={false} />
      </mesh>
      <Glow position={[0, 0.38, 0.05]} size={1.25 * (0.6 + 0.4 * g)} opacity={g} />
      {/* shutter button */}
      <mesh position={[0, -PHONE.h / 2 + 0.38, 0.002]}>
        <ringGeometry args={[0.17, 0.22, 40]} />
        <meshBasicMaterial color="#e8e8ee" toneMapped={false} />
      </mesh>
      <mesh position={[0, -PHONE.h / 2 + 0.38, 0.002]}>
        <circleGeometry args={[0.14, 40]} />
        <meshBasicMaterial color="#e8e8ee" toneMapped={false} />
      </mesh>
    </group>
  );
};

/* ---------- TV ---------- */

export const TV: React.FC<{ position?: [number, number, number]; sensor: number; volume: number }> = ({ position = [0, 0, 0], sensor, volume }) => {
  const body = useRounded(4.6, 2.75, 0.2, 0.06);
  return (
    <group position={position}>
      <mesh geometry={body}>
        <meshStandardMaterial color="#14161b" roughness={0.35} metalness={0.5} />
      </mesh>
      <mesh position={[0, 0.06, 0.102]}>
        <planeGeometry args={[4.4, 2.42]} />
        <meshBasicMaterial color="#0e1626" toneMapped={false} />
      </mesh>
      {/* volume bar appears when the code is read */}
      <group position={[0, -0.55, 0.106]} visible={volume > 0.01}>
        <mesh>
          <planeGeometry args={[2.6, 0.2]} />
          <meshBasicMaterial color="#2a3550" transparent opacity={volume} toneMapped={false} />
        </mesh>
        <mesh position={[-1.3 + (2.6 * (0.45 + 0.15 * volume)) / 2, 0, 0.001]}>
          <planeGeometry args={[2.6 * (0.45 + 0.15 * volume), 0.2]} />
          <meshBasicMaterial color="#e9edf7" transparent opacity={volume} toneMapped={false} />
        </mesh>
      </group>
      {/* infrared sensor window on the bottom bezel */}
      <mesh position={[0, -1.25, 0.105]}>
        <planeGeometry args={[0.28, 0.12]} />
        <meshBasicMaterial color={sensor > 0.05 ? P.green : "#2a1a22"} toneMapped={false} transparent opacity={1} />
      </mesh>
      <Glow position={[0, -1.25, 0.2]} size={0.9} opacity={sensor * 0.8} core="#e4ffe9" edge={P.green} />
    </group>
  );
};

/* ---------- schematic infrared rings ---------- */

/** Dashed-looking rings travelling from `from` to `to`, emitted while the code bit is on. */
export const IRRings: React.FC<{ from: [number, number, number]; to: [number, number, number]; t: number; code: number[]; start: number; end: number; opacity: number; travel?: number; rate?: number; color?: string }> = ({ from, to, t, code, start, end, opacity, travel = 1.1, rate = 12, color = P.irGhost }) => {
  if (opacity <= 0.001) return null;
  const dir = new THREE.Vector3(...to).sub(new THREE.Vector3(...from));
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir.clone().normalize());
  const rings: React.ReactNode[] = [];
  const first = Math.ceil(Math.max(start, t - travel) * rate);
  const last = Math.floor(Math.min(end, t) * rate);
  for (let k = first; k <= last; k++) {
    const te = k / rate;
    if (!bitAt(code, te, rate)) continue;
    const u = (t - te) / travel;
    if (u < 0 || u > 1) continue;
    const p = new THREE.Vector3(...from).addScaledVector(dir, u);
    const r = 0.18 + u * 0.55;
    rings.push(
      <mesh key={k} position={p} quaternion={q}>
        <ringGeometry args={[r * 0.86, r, 48, 1, 0, Math.PI * 2]} />
        <meshBasicMaterial color={color} transparent opacity={opacity * (1 - u * 0.6)} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} />
      </mesh>,
    );
  }
  return <group>{rings}</group>;
};
