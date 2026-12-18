import { useMemo } from "react";
import * as THREE from "three";
import { seeded } from "../../engine/deterministic";
import { P } from "./palette";

/** Procedural Earth texture: ocean + value-noise continents + ice caps. */
const useEarthTexture = () =>
  useMemo(() => {
    const W = 1024, H = 512;
    const c = document.createElement("canvas"); c.width = W; c.height = H;
    const ctx = c.getContext("2d")!;
    const img = ctx.createImageData(W, H);
    const rnd = seeded(42);
    const G = 24; const grid: number[] = [];
    for (let i = 0; i < (G + 1) * (G / 2 + 1) * 4; i++) grid.push(rnd());
    const vn = (x: number, y: number, g: number) => {
      // tileable horizontally
      const gx = Math.floor(x), gy = Math.floor(y), fx = x - gx, fy = y - gy;
      const at = (i: number, j: number) => grid[(((i % g) + g) % g) + j * (g + 1) + 7 * g];
      const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
      const a = at(gx, gy), b = at(gx + 1, gy), cc = at(gx, gy + 1), d = at(gx + 1, gy + 1);
      return a + (b - a) * sx + (cc - a) * sy + (a - b - cc + d) * sx * sy;
    };
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const u = (x / W) * 8, v = (y / H) * 4;
        const n = vn(u, v, 8) * 0.55 + vn(u * 2, v * 2, 16) * 0.3 + vn(u * 4, v * 4, 32) * 0.15;
        const lat = Math.abs(y / H - 0.5) * 2;
        const i = (y * W + x) * 4;
        let r = 22, g = 70, b = 150;
        if (n > 0.56) { const k = Math.min(1, (n - 0.56) * 6); r = 60 + 40 * k; g = 120 - 10 * k; b = 70 - 10 * k; }
        if (lat > 0.84) { r = 232; g = 238; b = 245; }
        img.data[i] = r; img.data[i + 1] = g; img.data[i + 2] = b; img.data[i + 3] = 255;
      }
    ctx.putImageData(img, 0, 0);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping;
    return t;
  }, []);

/** Procedural Moon texture: grey with seeded craters. */
const useMoonTexture = () =>
  useMemo(() => {
    const W = 512, H = 256;
    const c = document.createElement("canvas"); c.width = W; c.height = H;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#a9adb8"; ctx.fillRect(0, 0, W, H);
    const rnd = seeded(7);
    for (let k = 0; k < 14; k++) { // maria
      ctx.fillStyle = `rgba(70,74,86,${0.25 + rnd() * 0.25})`;
      ctx.beginPath(); ctx.ellipse(rnd() * W, 40 + rnd() * (H - 80), 20 + rnd() * 50, 14 + rnd() * 30, rnd() * 3, 0, Math.PI * 2); ctx.fill();
    }
    for (let k = 0; k < 120; k++) { // craters
      const x = rnd() * W, y = rnd() * H, r = 2 + rnd() * rnd() * 16;
      ctx.fillStyle = "rgba(60,62,72,0.35)"; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(235,235,240,0.35)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x - r * 0.15, y - r * 0.15, r, Math.PI * 0.9, Math.PI * 1.7); ctx.stroke();
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);

export const Stars: React.FC<{ count?: number; seed?: number; opacity?: number }> = ({ count = 500, seed = 3, opacity = 1 }) => {
  const geo = useMemo(() => {
    const r = seeded(seed); const pos: number[] = [];
    for (let i = 0; i < count; i++) pos.push((r() - 0.5) * 60, (r() - 0.5) * 80, -20 - r() * 20);
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    return g;
  }, [count, seed]);
  return (
    <points geometry={geo}>
      <pointsMaterial color="#dfe6ff" size={0.07} sizeAttenuation transparent opacity={0.8 * opacity} depthWrite={false} />
    </points>
  );
};

export const EARTH = { y: -2.7, r: 1.55 };
export const MOON = { y: 4.75, r: 0.62 };

/** Earth at the bottom, Moon at the top, an optional paper column between them. */
export const EarthMoonScene: React.FC<{ t: number; columnFrac: number; columnOpacity?: number; glow?: number }> = ({ t, columnFrac, columnOpacity = 1, glow = 0 }) => {
  const earthTex = useEarthTexture();
  const moonTex = useMoonTexture();
  const base = EARTH.y + EARTH.r * 0.985;
  const full = MOON.y - MOON.r - base;
  const h = Math.max(0.0001, full * Math.min(1, columnFrac));
  return (
    <>
      <Stars />
      <ambientLight intensity={0.12} />
      <directionalLight position={[-6, 3, 5]} intensity={2.6} color="#fff4e0" />
      <directionalLight position={[5, -1, -3]} intensity={0.35} color="#6f8cff" />
      <mesh position={[0, EARTH.y, 0]} rotation={[0.35, t * 0.12, 0.1]}>
        <sphereGeometry args={[EARTH.r, 96, 64]} />
        <meshStandardMaterial map={earthTex} roughness={0.7} metalness={0} />
      </mesh>
      {/* thin atmosphere rim */}
      <mesh position={[0, EARTH.y, -0.05]}>
        <sphereGeometry args={[EARTH.r * 1.035, 64, 48]} />
        <meshBasicMaterial color={P.earth} transparent opacity={0.16} side={THREE.BackSide} />
      </mesh>
      <mesh position={[0, MOON.y, 0]} rotation={[0, -t * 0.05, 0]}>
        <sphereGeometry args={[MOON.r, 64, 48]} />
        <meshStandardMaterial map={moonTex} roughness={0.95} />
      </mesh>
      {columnFrac > 0.0005 && (
        <mesh position={[0, base + h / 2, 0.3]}>
          <boxGeometry args={[0.13, h, 0.13]} />
          <meshStandardMaterial color={P.paper} emissive={P.gold} emissiveIntensity={0.25 + glow * 0.8} transparent opacity={columnOpacity} roughness={0.6} />
        </mesh>
      )}
      {glow > 0 && (
        <mesh position={[0, MOON.y - MOON.r, 0.4]}>
          <sphereGeometry args={[0.35 + glow * 0.25, 32, 24]} />
          <meshBasicMaterial color={P.gold} transparent opacity={0.35 * glow} depthWrite={false} />
        </mesh>
      )}
    </>
  );
};

/** Height of the stack after k folds of 0.1 mm paper, in metres. */
export const stackHeight = (k: number) => 1e-4 * Math.pow(2, k);

export const fmtHeight = (m: number) => {
  if (m < 0.01) return `${(m * 1000).toFixed(1)} mm`;
  if (m < 1) return `${(m * 100).toFixed(m < 0.1 ? 1 : 0)} cm`;
  if (m < 1000) return `${m.toFixed(m < 10 ? 1 : 0)} m`;
  const km = m / 1000;
  return `${km < 10 ? km.toFixed(1) : Math.round(km).toLocaleString("en-US")} km`;
};
