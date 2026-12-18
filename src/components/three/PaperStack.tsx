import { useMemo } from "react";
import * as THREE from "three";
import { seeded } from "../../engine/deterministic";

/**
 * A sheet folded in half k times (plus a fold in progress, p in 0..1).
 * Folds alternate between the x axis and the z axis, like folding a real sheet.
 * Sizes are in metres; `layer` is the thickness of one sheet.
 * Moving half rotates about the hinge line on the top face, landing on top.
 */

const paperTop = () => {
  const c = document.createElement("canvas"); c.width = c.height = 256;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#f3ead8"; ctx.fillRect(0, 0, 256, 256);
  const r = seeded(7);
  for (let i = 0; i < 900; i++) { // faint fibres
    ctx.strokeStyle = `rgba(150,130,100,${0.03 + r() * 0.05})`; ctx.lineWidth = 0.6;
    const x = r() * 256, y = r() * 256, a = r() * Math.PI;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * 6, y + Math.sin(a) * 6); ctx.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
};

const stripes = () => {
  const c = document.createElement("canvas"); c.width = 8; c.height = 16;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#efe5cf"; ctx.fillRect(0, 0, 8, 16);
  ctx.fillStyle = "#a89878"; ctx.fillRect(0, 13, 8, 3);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; return t;
};

const useMats = (layers: number) => {
  const top = useMemo(paperTop, []);
  const side = useMemo(stripes, []);
  return useMemo(() => {
    const s = side.clone(); s.needsUpdate = true; s.repeat.set(1, layers);
    const sideM = new THREE.MeshStandardMaterial({ map: s, roughness: 0.85 });
    const topM = new THREE.MeshStandardMaterial({ map: top, roughness: 0.8 });
    return [sideM, sideM, topM, topM, sideM, sideM];
  }, [top, side, layers]);
};

const Slab: React.FC<{ size: [number, number, number]; position: [number, number, number]; layers: number }> = ({ size, position, layers }) => {
  const mats = useMats(Math.min(layers, 256));
  return <mesh position={position} material={mats} castShadow receiveShadow><boxGeometry args={size} /></mesh>;
};

export const sizeAfter = (k: number, w0: number, d0: number) => {
  let wx = w0, wz = d0;
  for (let i = 0; i < k; i++) { if (i % 2 === 0) wx /= 2; else wz /= 2; }
  return [wx, wz] as const;
};

export const PaperStack: React.FC<{ k: number; p: number; w0?: number; d0?: number; layer?: number }> = ({ k, p, w0 = 0.297, d0 = 0.21, layer = 0.0001 }) => {
  const [wx, wz] = sizeAfter(k, w0, d0);
  const L = 2 ** k;
  const T = L * layer;
  if (p <= 0) return <Slab size={[wx, T, wz]} position={[0, T / 2, 0]} layers={L} />;
  const alongX = k % 2 === 0;
  const ang = Math.PI * p;
  if (alongX) {
    // fixed half on −x, moving half on +x hinged at x=0 on top face; recentre smoothly
    return (
      <group position={[(wx / 4) * p, 0, 0]}>
        <Slab size={[wx / 2, T, wz]} position={[-wx / 4, T / 2, 0]} layers={L} />
        <group position={[0, T, 0]} rotation={[0, 0, ang]}>
          <Slab size={[wx / 2, T, wz]} position={[wx / 4, -T / 2, 0]} layers={L} />
        </group>
      </group>
    );
  }
  return (
    <group position={[0, 0, (wz / 4) * p]}>
      <Slab size={[wx, T, wz / 2]} position={[0, T / 2, -wz / 4]} layers={L} />
      <group position={[0, T, 0]} rotation={[-ang, 0, 0]}>
        <Slab size={[wx, T, wz / 2]} position={[0, -T / 2, wz / 4]} layers={L} />
      </group>
    </group>
  );
};
