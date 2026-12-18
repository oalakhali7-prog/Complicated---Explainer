import { useMemo } from "react";
import * as THREE from "three";
import { seeded } from "../../engine/deterministic";

/** Procedural Moon: grey sphere with seeded maria and craters drawn to a canvas. */
export const Moon: React.FC<{ position: [number, number, number]; radius: number; rotationY?: number }> = ({ position, radius, rotationY = 0 }) => {
  const tex = useMemo(() => {
    const c = document.createElement("canvas"); c.width = 1024; c.height = 512;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#b9bec6"; ctx.fillRect(0, 0, 1024, 512);
    const r = seeded(42);
    for (let i = 0; i < 9; i++) { // dark plains
      const x = r() * 1024, y = 140 + r() * 240, rad = 60 + r() * 110;
      const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
      g.addColorStop(0, "rgba(70,76,88,0.55)"); g.addColorStop(1, "rgba(70,76,88,0)");
      ctx.fillStyle = g; ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    for (let i = 0; i < 260; i++) { // craters
      const x = r() * 1024, y = r() * 512, rad = 2 + r() ** 3 * 26;
      ctx.fillStyle = "rgba(60,64,72,0.35)"; ctx.beginPath(); ctx.arc(x, y, rad, 0, 7); ctx.fill();
      ctx.strokeStyle = "rgba(235,238,242,0.35)"; ctx.lineWidth = Math.max(1, rad * 0.18);
      ctx.beginPath(); ctx.arc(x - rad * 0.12, y - rad * 0.12, rad, Math.PI * 0.9, Math.PI * 1.9); ctx.stroke();
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }, []);
  return (
    <mesh position={position} rotation={[0.2, rotationY, 0]}>
      <sphereGeometry args={[radius, 96, 64]} />
      <meshStandardMaterial map={tex} bumpMap={tex} bumpScale={0.6} roughness={0.95} />
    </mesh>
  );
};
