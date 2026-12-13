import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { CameraRig } from "../../components/three/CameraRig";
import { StudioEnvironment } from "../../components/three/Environment";
import { Container, Ripple } from "../../components/three/Container";
import { Backdrop } from "../../components/effects/Backdrop";
import { FONT_DISPLAY, FONT_TEXT } from "../../config/brand";
import { ramp } from "../../engine/deterministic";
import { dropY } from "./motion";
import { P } from "./palette";
import { CUE } from "./timeline";

const GAP = 4.4, FILL = 1.75, SIZE = 0.72, START = 2.95;
const DROPS = { wax: 0.45, iron: 4.45, ice: 8.95 };

/** Scene 1 (0–10.95 s): wax and iron sink in their own liquid; ice floats. */
export const S1Sink: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const t = f / fps;
  const camX = interpolate(t, [0, 3.95, 4.7, 8.05, 8.8], [-GAP, -GAP, 0, 0, GAP], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  const dolly = interpolate(t, [0, 11], [7.8, 7.0]);
  const common = { startY: START, surface: FILL, size: SIZE, floor: 0 };
  const waxY = dropY(t, DROPS.wax, { ...common, mode: "sink", sinkTime: 2.6 });
  const ironY = dropY(t, DROPS.iron, { ...common, mode: "sink", sinkTime: 1.6 });
  const iceY = dropY(t, DROPS.ice, { ...common, mode: "float", submerged: 0.92 });
  const hit = (d: number) => t - d - 0.38;

  // Title per beaker
  const which = t < 4.3 ? 0 : t < 8.4 ? 1 : 2;
  const names = ["Wax", "Iron", "Ice"];
  const verdict = [t > CUE.waxSinks - 0.6, t > 6.0, t > CUE.iceFloat + 0.3][which];
  const verdictText = ["SINKS", "SINKS", "FLOATS?"][which];
  const verdictColor = which === 2 ? P.ice : "#ffb37a";
  const segStart = [0, 4.3, 8.4][which];
  const titleIn = ramp(f, Math.round(segStart * fps), Math.round(segStart * fps) + 10);
  const vT = [CUE.waxSinks - 0.6, 6.0, CUE.iceFloat + 0.3][which];
  const vIn = verdict ? ramp(f, Math.round(vT * fps), Math.round(vT * fps) + 6) : 0;

  return (
    <AbsoluteFill>
      <Backdrop top="#13263a" bottom={P.navy0} />
      <ThreeCanvas width={width} height={height}>
        <CameraRig position={[camX, 2.9, dolly]} target={[camX, 1.75, 0]} fov={42} />
        <StudioEnvironment intensity={0.55} />
        <ambientLight intensity={0.2} />
        <directionalLight position={[-4, 6, 6]} intensity={1.8} color="#eaf2ff" />
        <directionalLight position={[5, 3, -5]} intensity={1.6} color="#7fd4ff" />
        {/* floor */}
        <mesh position={[0, -0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[40, 20]} /><meshStandardMaterial color="#0c1824" roughness={0.6} metalness={0.2} /></mesh>

        <Container position={[-GAP, 0, 0]} fill={FILL} liquid={P.wax} liquidEmissive="#a8651c" liquidGlow={0.25} liquidOpacity={0.6}>
          <mesh position={[0, waxY, -0.42]} rotation={[0.2, 0.5, 0.1]}><boxGeometry args={[SIZE, SIZE, SIZE]} /><meshStandardMaterial color={P.waxSolid} roughness={0.55} /></mesh>
          <Ripple y={FILL} age={hit(DROPS.wax)} maxR={0.5} />
        </Container>

        <Container position={[0, 0, 0]} wall="ceramic" fill={FILL} liquid={P.iron} liquidEmissive="#ff5a10" liquidGlow={1.1} liquidOpacity={0.6}>
          <mesh position={[0, ironY, -0.42]} rotation={[0.15, -0.4, 0.05]}><boxGeometry args={[SIZE, SIZE, SIZE]} /><meshStandardMaterial color={P.ironSolid} metalness={0.85} roughness={0.35} /></mesh>
          <pointLight position={[0, FILL + 0.6, 0.6]} color="#ff7a2e" intensity={6} distance={4} />
          <Ripple y={FILL} age={hit(DROPS.iron)} maxR={0.5} />
        </Container>

        <Container position={[GAP, 0, 0]} fill={FILL} liquid="#4aa3d8" liquidEmissive="#0a3a5c" liquidGlow={0.2} liquidOpacity={0.55}>
          <mesh position={[0, iceY, -0.42]} rotation={[0, 0.5, 0]}><boxGeometry args={[SIZE, SIZE, SIZE]} /><meshStandardMaterial color="#e6f8ff" roughness={0.12} metalness={0.05} emissive="#9fe7ff" emissiveIntensity={0.18} transparent opacity={0.92} /></mesh>
          <Ripple y={FILL} age={hit(DROPS.ice)} maxR={0.5} />
        </Container>
      </ThreeCanvas>

      <div style={{ position: "absolute", top: 230, width: "100%", textAlign: "center", opacity: titleIn, transform: `translateY(${(1 - titleIn) * 18}px)` }}>
        <div style={{ fontFamily: FONT_TEXT, fontWeight: 500, fontSize: 34, color: P.dim, letterSpacing: 4, textTransform: "uppercase" }}>Solid in its own liquid</div>
        <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 120, color: P.text, lineHeight: 1.1 }}>{names[which]}</div>
      </div>
      <div style={{ position: "absolute", top: 470, width: "100%", textAlign: "center", opacity: vIn }}>
        <span style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 54, color: verdictColor, letterSpacing: 8, border: `4px solid ${verdictColor}`, padding: "6px 24px 6px 32px", borderRadius: 10 }}>{verdictText}</span>
      </div>
    </AbsoluteFill>
  );
};
