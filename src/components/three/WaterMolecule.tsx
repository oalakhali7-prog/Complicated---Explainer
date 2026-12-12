import * as THREE from "three";
import { useMemo } from "react";

const HALF = (104.5 / 2) * (Math.PI / 180);
const OH = 0.78; // O–H centre distance (space-filling, schematic scale)

/**
 * Space-filling water molecule. Local frame: O at origin, H atoms below it,
 * so the dipole (− to +) points along −y. rotation z = +π/2 points it along +x.
 */
export const WaterMolecule: React.FC<{ position?: [number, number, number]; rotationZ?: number; rotationY?: number; scale?: number; heat?: number; halo?: number; haloPos?: number }> = ({ position = [0, 0, 0], rotationZ = 0, rotationY = 0, scale = 1, heat = 0, halo = 0, haloPos = halo }) => {
  const oCol = useMemo(() => new THREE.Color("#e4572e"), []);
  const hCol = useMemo(() => new THREE.Color("#f1efe7").lerp(new THREE.Color("#ffd29a"), heat * 0.6), [heat]);
  const h = [
    [Math.sin(HALF) * OH, -Math.cos(HALF) * OH, 0],
    [-Math.sin(HALF) * OH, -Math.cos(HALF) * OH, 0],
  ] as [number, number, number][];
  return (
    <group position={position} rotation={[0, rotationY, rotationZ]} scale={scale}>
      <mesh><sphereGeometry args={[0.62, 48, 32]} /><meshStandardMaterial color={oCol} roughness={0.28} metalness={0.05} emissive="#ff6b35" emissiveIntensity={heat * 0.5} /></mesh>
      {h.map((p, i) => (
        <mesh key={i} position={p}><sphereGeometry args={[0.4, 40, 28]} /><meshStandardMaterial color={hCol} roughness={0.3} emissive="#ffb347" emissiveIntensity={heat * 0.35} /></mesh>
      ))}
      {(halo > 0 || haloPos > 0) && (
        <>
          <mesh position={[0, 0.2, 0]}><sphereGeometry args={[0.95, 32, 24]} /><meshBasicMaterial color="#4cc9f0" transparent opacity={0.16 * halo} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>
          <mesh position={[0, -Math.cos(HALF) * OH - 0.12, 0]}><sphereGeometry args={[0.85, 32, 24]} /><meshBasicMaterial color="#ffb347" transparent opacity={0.2 * haloPos} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>
        </>
      )}
    </group>
  );
};
