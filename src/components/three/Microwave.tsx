import { useMemo } from "react";
import * as THREE from "three";

const W = 5, H = 3, D = 3.4, T = 0.08; // outer size and panel thickness
const DIV = 1.25; // x of divider between cavity and control panel

/** Door screen: the perforated metal mesh that keeps microwaves inside. */
const useMeshTexture = () =>
  useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, 64, 64); // opaque metal
    ctx.fillStyle = "#000";
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
      ctx.beginPath(); ctx.arc(8 + x * 16 + (y % 2) * 8, 8 + y * 16, 7.2, 0, Math.PI * 2); ctx.fill();
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(26, 18);
    return t;
  }, []);

const useDisplayTexture = (text: string) =>
  useMemo(() => {
    const c = document.createElement("canvas"); c.width = 256; c.height = 96;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#071016"; ctx.fillRect(0, 0, 256, 96);
    ctx.font = "700 64px 'Space Grotesk'"; ctx.fillStyle = "#4cc9f0"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.shadowColor = "#4cc9f0"; ctx.shadowBlur = 14; ctx.fillText(text, 128, 52);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }, [text]);

export const Microwave: React.FC<{ glow: number; plateAngle: number; display?: string; position?: [number, number, number]; rotationY?: number }> = ({ glow, plateAngle, display = "1:30", position = [0, 0, 0], rotationY = 0 }) => {
  const meshTex = useMeshTexture();
  const dispTex = useDisplayTexture(display);
  const body = <meshStandardMaterial color="#c8ccd2" metalness={0.75} roughness={0.32} />;
  const dark = <meshStandardMaterial color="#1a1e24" metalness={0.4} roughness={0.5} />;
  const inner = <meshStandardMaterial color="#d9d4c8" roughness={0.6} emissive="#ffb347" emissiveIntensity={0.9 * glow} />;
  const cx = (-W / 2 + DIV) / 2; // cavity centre x
  const cw = DIV + W / 2 - T;   // cavity width
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* outer shell */}
      <mesh position={[0, H / 2 - T / 2, 0]}><boxGeometry args={[W, T, D]} />{body}</mesh>
      <mesh position={[0, -H / 2 + T / 2, 0]}><boxGeometry args={[W, T, D]} />{body}</mesh>
      <mesh position={[-W / 2 + T / 2, 0, 0]}><boxGeometry args={[T, H, D]} />{body}</mesh>
      <mesh position={[W / 2 - T / 2, 0, 0]}><boxGeometry args={[T, H, D]} />{body}</mesh>
      <mesh position={[0, 0, -D / 2 + T / 2]}><boxGeometry args={[W, H, T]} />{body}</mesh>
      {/* cavity lining */}
      <mesh position={[cx, 0, -D / 2 + T + 0.01]}><planeGeometry args={[cw, H - 2 * T]} />{inner}</mesh>
      <mesh position={[cx, -H / 2 + T + 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[cw, D - 2 * T]} />{inner}</mesh>
      <mesh position={[cx, H / 2 - T - 0.01, 0]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[cw, D - 2 * T]} />{inner}</mesh>
      <mesh position={[-W / 2 + T + 0.01, 0, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[D - 2 * T, H - 2 * T]} />{inner}</mesh>
      <mesh position={[DIV - 0.01, 0, 0]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[D - 2 * T, H - 2 * T]} />{inner}</mesh>
      {/* turntable + bowl */}
      <group position={[cx, -H / 2 + T + 0.08, 0.05]} rotation={[0, plateAngle, 0]}>
        <mesh><cylinderGeometry args={[1.25, 1.25, 0.05, 64]} /><meshStandardMaterial color="#dfe9ee" transparent opacity={0.55} roughness={0.1} metalness={0.1} /></mesh>
        <mesh position={[0.25, 0.32, 0]}><cylinderGeometry args={[0.62, 0.38, 0.6, 48, 1, true]} /><meshStandardMaterial color="#f2efe8" roughness={0.35} side={THREE.DoubleSide} /></mesh>
        <mesh position={[0.25, 0.52, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.56, 48]} /><meshStandardMaterial color="#c4512b" roughness={0.55} emissive="#ff6b35" emissiveIntensity={0.15 * glow} /></mesh>
      </group>
      {glow > 0 && <pointLight position={[cx, 0.6, 0.4]} color="#ffbe6b" intensity={14 * glow} distance={7} decay={1.4} />}
      {/* door: frame bars around a perforated window */}
      <group position={[0, 0, D / 2 + 0.06]}>
        <mesh position={[cx, H / 2 - 0.2, 0]}><boxGeometry args={[cw + 0.1, 0.4, 0.12]} />{dark}</mesh>
        <mesh position={[cx, -H / 2 + 0.2, 0]}><boxGeometry args={[cw + 0.1, 0.4, 0.12]} />{dark}</mesh>
        <mesh position={[-W / 2 + 0.22, 0, 0]}><boxGeometry args={[0.44, H, 0.12]} />{dark}</mesh>
        <mesh position={[DIV - 0.18, 0, 0]}><boxGeometry args={[0.36, H, 0.12]} />{dark}</mesh>
        <mesh position={[cx + 0.04, 0, 0.0]}>
          <planeGeometry args={[cw - 0.6, H - 0.8]} />
          <meshStandardMaterial color="#20262d" metalness={0.6} roughness={0.4} alphaMap={meshTex} transparent opacity={0.88} alphaTest={0.02} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[cx + 0.04, 0, 0.055]}>
          <planeGeometry args={[cw - 0.6, H - 0.8]} />
          <meshStandardMaterial color="#0d1218" transparent opacity={0.18} roughness={0.05} metalness={0.2} />
        </mesh>
        {/* handle */}
        <mesh position={[DIV - 0.18, 0, 0.16]}><boxGeometry args={[0.12, H * 0.6, 0.16]} /><meshStandardMaterial color="#8e959e" metalness={0.85} roughness={0.25} /></mesh>
      </group>
      {/* control panel */}
      <group position={[(DIV + W / 2) / 2, 0, D / 2 + 0.03]}>
        <mesh><boxGeometry args={[W / 2 - DIV - 0.02, H - 0.02, 0.06]} />{dark}</mesh>
        <mesh position={[0, 0.95, 0.04]}><planeGeometry args={[0.9, 0.34]} /><meshBasicMaterial map={dispTex} toneMapped={false} /></mesh>
        {[0, 1, 2].map((r) => [0, 1].map((c) => (
          <mesh key={`${r}${c}`} position={[-0.22 + c * 0.44, 0.35 - r * 0.32, 0.05]}><boxGeometry args={[0.34, 0.2, 0.04]} /><meshStandardMaterial color="#2c333c" roughness={0.6} /></mesh>
        )))}
        <mesh position={[0, -0.85, 0.08]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.3, 0.32, 0.14, 48]} /><meshStandardMaterial color="#9aa1aa" metalness={0.85} roughness={0.28} /></mesh>
      </group>
      {/* contact shadow */}
      <mesh position={[0, -H / 2 - 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[W * 1.6, D * 1.8]} /><meshBasicMaterial map={useShadowTex()} transparent depthWrite={false} /></mesh>
    </group>
  );
};

const useShadowTex = () =>
  useMemo(() => {
    const c = document.createElement("canvas"); c.width = c.height = 128;
    const ctx = c.getContext("2d")!;
    const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
    g.addColorStop(0, "rgba(0,0,0,0.75)"); g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }, []);
