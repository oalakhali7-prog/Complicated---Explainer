import { useMemo } from "react";
import * as THREE from "three";

/**
 * Procedural over-ear headphones. Origin at the headband's centre line;
 * cups hang at y ≈ -1.9, x = ±1.55. All geometry is built in code.
 */
export const Headphones: React.FC<{ glow?: number; glowColor?: string; position?: [number, number, number]; rotation?: [number, number, number] }> = ({ glow = 0, glowColor = "#35d0e0", position = [0, 0, 0], rotation = [0, 0, 0] }) => {
  const band = useMemo(() => new THREE.TorusGeometry(1.55, 0.11, 24, 96, Math.PI), []);
  const pad = useMemo(() => new THREE.TorusGeometry(1.32, 0.07, 16, 80, Math.PI * 0.72), []);
  return (
    <group position={position} rotation={rotation}>
      {/* headband: graphite outer + soft underside pad */}
      <mesh geometry={band} castShadow>
        <meshPhysicalMaterial color="#2a2e36" roughness={0.42} metalness={0.15} clearcoat={0.6} clearcoatRoughness={0.35} />
      </mesh>
      <mesh geometry={pad} rotation={[0, 0, Math.PI * 0.14]}>
        <meshStandardMaterial color="#1a1c21" roughness={0.95} />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 1.55, 0, 0]}>
          {/* metal slider */}
          <mesh position={[0, -0.45, 0]}>
            <cylinderGeometry args={[0.045, 0.045, 0.9, 16]} />
            <meshStandardMaterial color="#b9c0cc" metalness={1} roughness={0.25} />
          </mesh>
          {/* yoke */}
          <mesh position={[0, -1.0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <torusGeometry args={[0.62, 0.05, 12, 48, Math.PI]} />
            <meshStandardMaterial color="#c7ccd6" metalness={1} roughness={0.3} />
          </mesh>
          <Cup side={s} glow={glow} glowColor={glowColor} />
        </group>
      ))}
    </group>
  );
};

const Cup: React.FC<{ side: number; glow: number; glowColor: string }> = ({ side, glow, glowColor }) => (
  <group position={[0, -1.9, 0]} rotation={[0, 0, (-side * Math.PI) / 2]}>
    {/* shell (axis along x after rotation): outer face points away from head */}
    <mesh position={[0, -0.08 * -1, 0]}>
      <cylinderGeometry args={[0.78, 0.84, 0.42, 64]} />
      <meshPhysicalMaterial color="#2c3039" roughness={0.38} metalness={0.2} clearcoat={0.7} clearcoatRoughness={0.3} />
    </mesh>
    {/* outer face cap + accent ring */}
    <mesh position={[0, 0.22, 0]}>
      <cylinderGeometry args={[0.72, 0.78, 0.04, 64]} />
      <meshStandardMaterial color="#3a3f4a" roughness={0.6} metalness={0.3} />
    </mesh>
    <mesh position={[0, 0.245, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.55, 0.018, 8, 64]} />
      <meshStandardMaterial color={glowColor} emissive={glowColor} emissiveIntensity={0.4 + 2.2 * glow} />
    </mesh>
    {/* outer mic hole */}
    <mesh position={[0.42, 0.25, 0.3]}>
      <cylinderGeometry args={[0.035, 0.035, 0.02, 16]} />
      <meshStandardMaterial color="#090a0c" />
    </mesh>
    {/* cushion */}
    <mesh position={[0, -0.3, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.62, 0.2, 24, 64]} />
      <meshStandardMaterial color="#17191e" roughness={0.9} />
    </mesh>
    <mesh position={[0, -0.25, 0]}>
      <cylinderGeometry args={[0.5, 0.5, 0.05, 48]} />
      <meshStandardMaterial color="#101114" roughness={1} />
    </mesh>
  </group>
);
