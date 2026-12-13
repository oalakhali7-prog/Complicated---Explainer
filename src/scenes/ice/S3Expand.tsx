import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { CameraRig } from "../../components/three/CameraRig";
import { StudioEnvironment } from "../../components/three/Environment";
import { Container, Ripple } from "../../components/three/Container";
import { Backdrop } from "../../components/effects/Backdrop";
import { FONT_DISPLAY, FONT_TEXT } from "../../config/brand";
import { clamp01, lerp } from "../../engine/deterministic";
import { Easing } from "remotion";
import { dropY } from "./motion";
import { P } from "./palette";
import { CUE } from "./timeline";

const S0 = 1122 / 30;
const FILL = 1.6, H = 2.4, R = 0.72, X = 0.9;
const eio = Easing.inOut(Easing.cubic);
const seg = (t: number, a: number, b: number) => eio(clamp01((t - a) / (b - a)));

/** Scene 3 (37.4–46.8 s): the same water takes ~9 % more room as ice, so it floats. */
export const S3Expand: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const t = f / fps + S0;
  const freeze = seg(t, 37.9, 39.6);
  const level = FILL * (1 + 0.09 * freeze); // same cross-section, so height grows by the volume ratio
  const plus = seg(t, CUE.nine, CUE.nine + 0.4);
  const same = seg(t, CUE.same - 0.2, CUE.same + 0.3);
  const swap = seg(t, 43.5, 44.4);
  const iceY = dropY(t, 44.35, { startY: 3.0, surface: 1.5, size: 0.7, floor: 0, mode: "float", submerged: 0.92 });
  const cam = lerp(9.2, 8.6, seg(t, S0, 43.4));

  const iceColor = new THREE.Color("#4aa3d8").lerp(new THREE.Color("#e3f6ff"), freeze);

  return (
    <AbsoluteFill>
      <Backdrop top="#12283d" bottom={P.navy0} />
      <ThreeCanvas width={width} height={height}>
        <CameraRig position={[0, 2.8, cam]} target={[0, 1.55, 0]} fov={42} />
        <StudioEnvironment intensity={0.55} />
        <ambientLight intensity={0.25} />
        <directionalLight position={[-4, 6, 6]} intensity={1.8} color="#eaf2ff" />
        <directionalLight position={[5, 3, -5]} intensity={1.4} color="#7fd4ff" />
        <mesh position={[0, -0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[30, 20]} /><meshStandardMaterial color="#0c1824" roughness={0.6} metalness={0.2} /></mesh>
        <group position={[0, -3 * swap, 0]} visible={swap < 0.999}>
          <Container position={[-X, 0, 0]} radius={R} height={H} fill={FILL} liquid="#4aa3d8" liquidEmissive="#0a3a5c" liquidGlow={0.2} liquidOpacity={0.6} />
          <Container position={[X, 0, 0]} radius={R} height={H} fill={level} liquid={`#${iceColor.getHexString()}`} liquidEmissive="#5cc8f0" liquidGlow={0.25 * freeze} liquidOpacity={lerp(0.6, 0.92, freeze)} />
          {/* reference line at the starting level */}
          <mesh position={[0, FILL, 0.05]}><boxGeometry args={[2 * X + 2 * R + 0.5, 0.025, 0.01]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.45} toneMapped={false} /></mesh>
          {/* bracket for the rise */}
          <mesh position={[X + R + 0.2, (FILL + level) / 2, 0.05]}><boxGeometry args={[0.05, Math.max(0.001, level - FILL), 0.01]} /><meshBasicMaterial color={P.ice} toneMapped={false} /></mesh>
        </group>
        <group position={[0, 3.2 * (1 - swap), 0]} visible={swap > 0.001}>
          <Container radius={1} height={2.3} fill={1.5} liquid="#4aa3d8" liquidEmissive="#0a3a5c" liquidGlow={0.2} liquidOpacity={0.55}>
            <mesh position={[0, iceY, -0.42]} rotation={[0, 0.5, 0]}><boxGeometry args={[0.7, 0.7, 0.7]} /><meshStandardMaterial color="#e6f8ff" roughness={0.12} emissive="#9fe7ff" emissiveIntensity={0.18} transparent opacity={0.92} /></mesh>
            <Ripple y={1.5} age={t - 44.35 - 0.38} maxR={0.5} />
          </Container>
        </group>
      </ThreeCanvas>
      <div style={{ position: "absolute", top: 220, width: "100%", textAlign: "center", fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 76, color: P.text, opacity: 1 - swap }}>
        Water <span style={{ color: P.dim }}>vs</span> <span style={{ color: P.ice }}>Ice</span>
      </div>
      <div style={{ position: "absolute", top: 340, width: "100%", textAlign: "center", fontFamily: FONT_TEXT, fontWeight: 500, fontSize: 36, color: P.dim, opacity: same * (1 - swap) }}>same amount of water in each</div>
      <div style={{ position: "absolute", top: 430, left: 600, fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 92, color: P.ice, opacity: plus * (1 - swap), textShadow: "0 0 24px rgba(159,231,255,0.5)" }}>+9%</div>
      <div style={{ position: "absolute", top: 220, width: "100%", textAlign: "center", opacity: swap }}>
        <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 72, color: P.text, lineHeight: 1.15 }}>Lighter for its size</div>
        <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 72, color: P.ice, opacity: seg(t, CUE.floats - 0.3, CUE.floats + 0.2) }}>→ floats</div>
      </div>
    </AbsoluteFill>
  );
};
