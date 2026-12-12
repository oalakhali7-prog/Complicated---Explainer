import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { CameraRig } from "../../components/three/CameraRig";
import { StudioEnvironment } from "../../components/three/Environment";
import { Backdrop } from "../../components/effects/Backdrop";
import { Tag } from "../../components/typography/Tag";
import { FONT_DISPLAY, FONT_TEXT } from "../../config/brand";
import { lerp, ramp } from "../../engine/deterministic";
import { CODES, Glow, IRRings } from "./parts";
import { P } from "./palette";
import { CUE } from "./timeline";
import { Title } from "./Title";
import { useScene } from "./util";

const EYE: [number, number, number] = [-1.5, 0.9, 0];
const CHIP: [number, number, number] = [1.5, 0.9, 0];
const BAYER = ["#a83a3a", "#2f8a5a", "#2f8a5a", "#3a5fb8"]; // R G / G B

const Eye: React.FC = () => (
  <group position={EYE} rotation={[-0.35, 0.15, 0]}>
    <mesh>
      <sphereGeometry args={[0.95, 48, 32]} />
      <meshStandardMaterial color="#ece8e0" roughness={0.35} />
    </mesh>
    <mesh rotation={[Math.PI / 2, 0, 0]}>
      <sphereGeometry args={[0.955, 48, 12, 0, Math.PI * 2, 0, 0.45]} />
      <meshStandardMaterial color="#4f86c0" roughness={0.4} />
    </mesh>
    <mesh rotation={[Math.PI / 2, 0, 0]}>
      <sphereGeometry args={[0.96, 48, 12, 0, Math.PI * 2, 0, 0.2]} />
      <meshStandardMaterial color="#05060a" roughness={0.2} />
    </mesh>
  </group>
);

/** Image sensor: a grid of red/green/blue pixels; `level` = how much infrared they register. */
const Chip: React.FC<{ level: number; filter: number }> = ({ level, filter }) => {
  const N = 6, S = 0.3, G = 0.045, step = S + G, off = ((N - 1) * step) / 2;
  const cells: React.ReactNode[] = [];
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
    const col = BAYER[(r % 2) * 2 + (c % 2)];
    cells.push(
      <mesh key={`${r}-${c}`} position={[c * step - off, off - r * step, 0.14]}>
        <boxGeometry args={[S, S, 0.08]} />
        <meshStandardMaterial color={col} roughness={0.35} metalness={0.1} emissive={P.glow} emissiveIntensity={level * 1.4} />
      </mesh>,
    );
  }
  return (
    <group position={CHIP} rotation={[-0.35, -0.15, 0]}>
      <mesh>
        <boxGeometry args={[2.5, 2.5, 0.2]} />
        <meshStandardMaterial color="#1d2330" roughness={0.4} metalness={0.6} />
      </mesh>
      {cells}
      {/* gold contact pads */}
      {Array.from({ length: 8 }, (_, i) => [-1, 1].map((s) => (
        <mesh key={`${i}${s}`} position={[s * 1.3, -1.05 + i * 0.3, 0]}>
          <boxGeometry args={[0.14, 0.12, 0.1]} />
          <meshStandardMaterial color="#c9a24a" metalness={0.9} roughness={0.3} />
        </mesh>
      )))}
      <Glow position={[0, 0, 0.4]} size={3.6} opacity={level * 0.55} />
      {/* infrared-blocking filter glass slides in from the right */}
      {filter > 0.001 && (
        <group position={[lerp(3.4, 0, filter), 0, 0.42]}>
          <mesh>
            <boxGeometry args={[2.4, 2.4, 0.08]} />
            <meshPhysicalMaterial color="#7fd0ff" transparent opacity={0.42} roughness={0.08} metalness={0} clearcoat={1} />
          </mesh>
        </group>
      )}
    </group>
  );
};

/** Scene 4 (40.2–47.85 s): the sensor registers infrared, the eye doesn't; phones add a filter. */
export const S4Sensor: React.FC = () => {
  const { f, t, at, width, height, len } = useScene("s4-sensor");
  const intro = ramp(f, 0, 30);
  const rings = ramp(f, at(CUE.sensorPick) - 6, at(CUE.sensorPick) + 8);
  const pick = ramp(f, at(CUE.someIR) - 4, at(CUE.someIR) + 16);
  const filter = ramp(f, at(CUE.filter) - 10, at(CUE.filter) + 12);
  const level = pick * lerp(1, 0.12, filter);
  const push = ramp(f, 0, len);
  return (
    <AbsoluteFill>
      <Backdrop top={P.bgTop} bottom={P.bgBottom} />
      <ThreeCanvas width={width} height={height}>
        <CameraRig position={[0, lerp(0.6, 0.9, push), lerp(16.5, 15.2, push)]} target={[0, 1.75, 0]} fov={42} />
        <StudioEnvironment intensity={0.5} />
        <ambientLight intensity={0.2} />
        <directionalLight position={[-3, 5, 6]} intensity={2.2} />
        <directionalLight position={[4, -1, -3]} intensity={1.2} color="#7a8cff" />
        <group scale={lerp(0.92, 1, intro)}>
          <Eye />
          <Chip level={level} filter={filter} />
        </group>
        {[EYE, CHIP].map((p, i) => (
          <IRRings key={i} from={[p[0], 3.9, 0.6]} to={[p[0], 2.0, 0.6]} t={t} code={CODES.power} start={CUE.sensorPick - 0.2} end={99} opacity={rings * 0.85} travel={0.9} />
        ))}
      </ThreeCanvas>
      <Title opacity={intro}>Eye vs camera sensor</Title>
      <Label x={540 - 300} text="Your eye" mark="no signal" markO={pick} color={P.dim} />
      <Label x={540 + 300} text="Camera sensor" mark={filter > 0.5 ? "+ filter: blocks most" : "picks some up"} markO={pick} color={P.accent} />
      <Tag top={330} opacity={rings}>Infrared drawn so you can see it</Tag>
    </AbsoluteFill>
  );
};

const Label: React.FC<{ x: number; text: string; mark: string; markO: number; color: string }> = ({ x, text, mark, markO, color }) => (
  <div style={{ position: "absolute", left: x - 230, width: 460, top: 1200, textAlign: "center" }}>
    <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 42, color: P.text, lineHeight: 1.05 }}>{text}</div>
    <div style={{ fontFamily: FONT_TEXT, fontWeight: 700, fontSize: 30, color, opacity: markO, marginTop: 2 }}>{mark}</div>
  </div>
);
