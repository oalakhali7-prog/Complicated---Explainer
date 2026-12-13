import * as THREE from "three";

/**
 * Cutaway container: only the back half of the wall is drawn, and the liquid
 * is a half-cylinder with a flat face toward the camera (+z), so objects in
 * the liquid stay visible. Base sits at y = 0.
 */
export const Container: React.FC<{
  position?: [number, number, number];
  radius?: number;
  height?: number;
  fill: number;
  liquid: string;
  liquidEmissive?: string;
  liquidGlow?: number;
  liquidOpacity?: number;
  wall?: "glass" | "ceramic";
  children?: React.ReactNode;
}> = ({ position = [0, 0, 0], radius = 1, height = 2.6, fill, liquid, liquidEmissive = "#000000", liquidGlow = 0, liquidOpacity = 0.62, wall = "glass", children }) => {
  const r = radius, lr = radius * 0.96;
  const wallMat = wall === "glass"
    ? <meshStandardMaterial color="#cfe8f5" transparent opacity={0.22} roughness={0.05} metalness={0.1} side={THREE.DoubleSide} depthWrite={false} />
    : <meshStandardMaterial color="#5b4a44" roughness={0.85} side={THREE.DoubleSide} />;
  const liqMat = (o: number) => <meshStandardMaterial color={liquid} emissive={liquidEmissive} emissiveIntensity={liquidGlow} transparent opacity={o} roughness={0.15} side={THREE.DoubleSide} depthWrite={false} />;
  return (
    <group position={position}>
      {/* back wall + base */}
      <mesh position={[0, height / 2, 0]}><cylinderGeometry args={[r, r, height, 64, 1, true, Math.PI / 2, Math.PI]} />{wallMat}</mesh>
      <mesh position={[0, 0.001, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[r, 64, 0, Math.PI]} />{wallMat}</mesh>
      {/* cut edges */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * r, height / 2, 0]}><boxGeometry args={[0.05, height, 0.05]} /><meshStandardMaterial color={wall === "glass" ? "#e6f6ff" : "#7a675f"} transparent opacity={wall === "glass" ? 0.55 : 1} roughness={0.2} /></mesh>
      ))}
      {/* objects inside, drawn before the transparent liquid */}
      {children}
      {fill > 0 && (
        <group>
          <mesh position={[0, fill / 2, 0]} renderOrder={2}><cylinderGeometry args={[lr, lr, fill, 64, 1, true, Math.PI / 2, Math.PI]} />{liqMat(liquidOpacity * 0.8)}</mesh>
          <mesh position={[0, fill, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={3}><circleGeometry args={[lr, 64, 0, Math.PI]} />{liqMat(liquidOpacity * 0.9)}</mesh>
          <mesh position={[0, fill / 2, 0.002]} renderOrder={4}><planeGeometry args={[2 * lr, fill]} />{liqMat(liquidOpacity * 0.55)}</mesh>
          {/* bright meniscus line on the cut face */}
          <mesh position={[0, fill, 0.004]} renderOrder={5}><planeGeometry args={[2 * lr, 0.025]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.5} toneMapped={false} /></mesh>
        </group>
      )}
    </group>
  );
};

/** Expanding ripple ring on a liquid surface (age in seconds). */
export const Ripple: React.FC<{ y: number; age: number; maxR?: number; z?: number }> = ({ y, age, maxR = 0.9, z = -0.35 }) => {
  if (age < 0 || age > 1.2) return null;
  const k = age / 1.2;
  return (
    <mesh position={[0, y + 0.01, z]} rotation={[-Math.PI / 2, 0, 0]} scale={0.1 + k * maxR}>
      <ringGeometry args={[0.85, 1, 48]} />
      <meshBasicMaterial color="#ffffff" transparent opacity={0.55 * (1 - k)} depthWrite={false} toneMapped={false} />
    </mesh>
  );
};
