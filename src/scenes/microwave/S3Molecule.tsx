import { AbsoluteFill, Easing, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { CameraRig } from "../../components/three/CameraRig";
import { StudioEnvironment } from "../../components/three/Environment";
import { WaterMolecule } from "../../components/three/WaterMolecule";
import { TextSprite } from "../../components/three/TextSprite";
import { Backdrop } from "../../components/effects/Backdrop";
import { C, FONT_DISPLAY } from "../../config/brand";
import { lerp, ramp } from "../../engine/deterministic";
import { CUE } from "./timeline";

const PLATE_X = 2.15;
const MOL_Y = 0.2;

/** Scene 3 (15.55–27.35 s): a lopsided molecule turns to line up with a field. */
export const S3Molecule: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const s0 = Math.round(15.55 * fps);
  const at = (sec: number) => Math.round(sec * fps) - s0;
  const t = f / fps;

  const neg = ramp(f, at(CUE.negative), at(CUE.negative) + 10);
  const pos = ramp(f, at(CUE.positive), at(CUE.positive) + 10);
  const plates = ramp(f, at(CUE.field), at(CUE.field) + 18, Easing.out(Easing.cubic));
  const align = ramp(f, at(CUE.field) + 22, at(CUE.lineUp) + 30, Easing.out(Easing.back(1.4)));
  const pull = ramp(f, at(CUE.field) - 10, at(CUE.field) + 30);

  // Molecule starts tilted (dipole pointing down-left), then rotates so its
  // positive (H) side faces the negative plate: dipole along +x.
  const rotZ = lerp(-0.55, Math.PI / 2, align);
  const spinY = Math.sin(t * 0.7) * 0.5 * (1 - align);
  const orbit = lerp(0.35, 0, pull) * Math.sin(t * 0.5);
  const dist = lerp(7.4, 9.2, pull);

  // Field "flow" markers travel from + plate to − plate.
  const flow = Array.from({ length: 5 }, (_, row) => Array.from({ length: 4 }, (_, k) => {
    const L = 2 * PLATE_X - 0.4;
    const x = -PLATE_X + 0.2 + ((t * 0.9 + k / 4 + row * 0.13) % 1) * L;
    return [x, MOL_Y - 2.0 + row * 1.0] as const;
  })).flat();

  return (
    <AbsoluteFill>
      <Backdrop top="#152231" />
      <ThreeCanvas width={width} height={height}>
        <CameraRig position={[Math.sin(orbit) * dist, MOL_Y + 0.2, Math.cos(orbit) * dist]} target={[0, MOL_Y - 0.35, 0]} fov={50} />
        <StudioEnvironment intensity={0.5} />
        <ambientLight intensity={0.2} />
        <directionalLight position={[-3, 5, 6]} intensity={2.2} />
        <directionalLight position={[4, -1, -3]} intensity={1.4} color="#4cc9f0" />
        <group position={[0, MOL_Y, 0]}>
          <WaterMolecule rotationZ={rotZ} rotationY={spinY} scale={1.05} halo={neg} haloPos={pos} />
          <group rotation={[0, spinY, rotZ]} scale={1.05}>
            <TextSprite text="δ−" color={C.field} size={0.55} position={[0, 1.25, 0.6]} opacity={neg} />
            <TextSprite text="δ+" color={C.heat1} size={0.55} position={[0, -1.45, 0.6]} opacity={pos} />
          </group>
        </group>
        {plates > 0 && (
          <group>
            {[-1, 1].map((side) => (
              <group key={side} position={[side * (PLATE_X + (1 - plates) * 2), MOL_Y, 0]}>
                <mesh><boxGeometry args={[0.12, 5.2, 2.2]} /><meshStandardMaterial color={side < 0 ? "#ffb347" : "#4cc9f0"} metalness={0.6} roughness={0.3} emissive={side < 0 ? "#ff8a3d" : "#2a9fd6"} emissiveIntensity={0.35} transparent opacity={plates} /></mesh>
                <TextSprite text={side < 0 ? "+" : "−"} size={0.9} color={side < 0 ? C.heat1 : C.field} position={[-side * 0.55, 1.95, 0.4]} opacity={plates} />
              </group>
            ))}
            {flow.map(([x, y], i) => (
              <mesh key={i} position={[x, y, -0.6]}>
                <sphereGeometry args={[0.06, 12, 8]} />
                <meshBasicMaterial color="#9fe3fb" transparent opacity={0.65 * plates} />
              </mesh>
            ))}
            {[0, 1, 2, 3, 4].map((row) => (
              <mesh key={row} position={[0, MOL_Y - 2.0 + row * 1.0, -0.6]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.012, 0.012, 2 * PLATE_X - 0.2, 6]} />
                <meshBasicMaterial color="#4cc9f0" transparent opacity={0.3 * plates} />
              </mesh>
            ))}
          </group>
        )}
      </ThreeCanvas>
      <div style={{ position: "absolute", top: 240, width: "100%", textAlign: "center", fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 64, color: C.text, opacity: ramp(f, 4, 18) * (1 - plates) }}>
        One water molecule
      </div>
      <div style={{ position: "absolute", top: 240, width: "100%", textAlign: "center", fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 64, color: C.text, opacity: plates }}>
        Electric field <span style={{ color: C.field }}>→</span>
      </div>
    </AbsoluteFill>
  );
};
