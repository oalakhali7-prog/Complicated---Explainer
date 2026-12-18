import { useMemo } from "react";
import * as THREE from "three";
import { PaperStack, sizeAfter } from "../../components/three/PaperStack";
import { Moon } from "../../components/three/Moon";
import { seeded } from "../../engine/deterministic";

export const MOON_POS: [number, number, number] = [0.6, 34, -16];

const Stars: React.FC<{ opacity: number }> = ({ opacity }) => {
  const geo = useMemo(() => {
    const r = seeded(11); const n = 1400; const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const u = r() * 2 - 1, a = r() * Math.PI * 2, R = 300;
      const s = Math.sqrt(1 - u * u);
      pos.set([R * s * Math.cos(a), Math.abs(R * u) * 0.9 + 10, R * s * Math.sin(a)], i * 3);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); return g;
  }, []);
  return <points geometry={geo}><pointsMaterial color="#dfe6f5" size={1.3} sizeAttenuation={false} transparent opacity={opacity} depthWrite={false} /></points>;
};

const usePool = () => useMemo(() => {
  const c = document.createElement("canvas"); c.width = c.height = 256;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, "rgba(46,58,84,1)"); g.addColorStop(0.55, "rgba(22,30,48,0.8)"); g.addColorStop(1, "rgba(10,14,24,0)");
  ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}, []);

const useShadow = () => useMemo(() => {
  const c = document.createElement("canvas"); c.width = c.height = 128;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(64, 64, 10, 64, 64, 64);
  g.addColorStop(0, "rgba(0,0,0,0.6)"); g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}, []);

/** Desk pool of light, paper stack, stars, Moon and an optional beam from the paper to the Moon. */
export const FoldWorld: React.FC<{ k: number; p: number; beam?: number; stars?: number }> = ({ k, p, beam = 0, stars = 0.8 }) => {
  const pool = usePool();
  const shadow = useShadow();
  const [wx, wz] = sizeAfter(k, 0.297, 0.21);
  const top = new THREE.Vector3(0, (2 ** k) * 0.0001, 0);
  const moon = new THREE.Vector3(...MOON_POS);
  const dir = moon.clone().sub(top);
  const len = dir.length() * beam;
  const mid = top.clone().add(dir.clone().normalize().multiplyScalar(len / 2));
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  return (
    <>
      <color attach="background" args={["#070b15"]} />
      <Stars opacity={stars} />
      <ambientLight intensity={0.25} color="#9fb0d8" />
      <directionalLight position={[-0.6, 1.2, 0.8]} intensity={2.4} color="#fff1dc" />
      <directionalLight position={[0.8, 0.3, -0.9]} intensity={1.1} color="#7fa6ff" />
      <directionalLight position={[14, -18, 30]} intensity={2.6} color="#ffffff" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.0005, 0]}><planeGeometry args={[2.4, 2.4]} /><meshBasicMaterial map={pool} transparent depthWrite={false} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0002, 0]}><planeGeometry args={[wx * 1.9 + 0.02, wz * 1.9 + 0.02]} /><meshBasicMaterial map={shadow} transparent depthWrite={false} /></mesh>
      <PaperStack k={k} p={p} />
      {beam > 0 && (
        <group position={mid.toArray()} quaternion={quat}>
          <mesh><cylinderGeometry args={[0.012, 0.012, len, 12]} /><meshBasicMaterial color="#ffc857" toneMapped={false} /></mesh>
          <mesh><cylinderGeometry args={[0.05, 0.05, len, 12]} /><meshBasicMaterial color="#ffc857" transparent opacity={0.18} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></mesh>
        </group>
      )}
      <Moon position={MOON_POS} radius={3.2} rotationY={0.4} />
    </>
  );
};
