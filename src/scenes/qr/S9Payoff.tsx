import { AbsoluteFill, Easing, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { FONT_TEXT } from "../../config/brand";
import { CameraRig } from "../../components/three/CameraRig";
import { StudioEnvironment } from "../../components/three/Environment";
import { lerp, ramp } from "../../engine/deterministic";
import { Bg, fade } from "./Frame";
import { QRCard3D } from "./QRCard3D";
import { FACE_ON } from "./S1Tear";
import { Q } from "./theme";
import { startOf, W } from "./timeline";

const Pill: React.FC<{ top: number; color: string; o: number; children: React.ReactNode }> = ({ top, color, o, children }) => (
  <div style={{ position: "absolute", top, width: "100%", display: "flex", justifyContent: "center", opacity: o, transform: `translateY(${(1 - o) * 18}px)` }}>
    <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 28px", borderRadius: 40, background: "rgba(10,16,28,0.8)", border: `2px solid ${color}88`, fontFamily: FONT_TEXT, fontWeight: 700, fontSize: 40, color: Q.text }}>
      <span style={{ width: 26, height: 26, borderRadius: 6, background: color }} />{children}
    </div>
  </div>
);

export const S9Payoff: React.FC = () => {
  const { fps, width, height } = useVideoConfig();
  const f = useCurrentFrame() + startOf("s9-payoff");
  const t = f / fps;
  const split = ramp(f, Math.round((W("two", 4) - 0.2) * fps), Math.round((W("message", 5) + 0.1) * fps), Easing.inOut(Easing.cubic));
  const orbit = ramp(f, startOf("s9-payoff"), startOf("s9-payoff") + 200, Easing.inOut(Easing.sin));
  const k = lerp(1, 0.55, split);
  const yTop = lerp(0, 1.35, split), yBot = lerp(0, -1.0, split);
  const tilt = lerp(0, -0.22, split);
  const ry = lerp(0.18, -0.14, orbit);
  return (
    <AbsoluteFill>
      <Bg glow={Q.msg} glowOpacity={0.1 + 0.1 * split} />
      <ThreeCanvas width={width} height={height}>
        <CameraRig position={FACE_ON.pos} target={FACE_ON.target} fov={FACE_ON.fov} />
        <StudioEnvironment intensity={0.35} />
        <ambientLight intensity={0.4} />
        <directionalLight position={[-3, 4, 6]} intensity={2.0} color="#fff1dc" />
        <directionalLight position={[4, -2, -3]} intensity={1.2} color="#7fb8ff" />
        {split < 0.02 ? (
          <QRCard3D xf={{ pos: [0, 0, 0], rot: [0, ry, 0] }} />
        ) : (
          <>
            <group position={[0, yBot, -0.4 * split]} scale={[k, k, k]} rotation={[tilt, ry, 0]}><QRCard3D mode="backup" /></group>
            <group position={[0, yTop, 0.4 * split]} scale={[k, k, k]} rotation={[tilt, ry, 0]}><QRCard3D mode="message" /></group>
          </>
        )}
      </ThreeCanvas>
      <Pill top={215} color={Q.msg} o={fade(t, W("message", 5) - 0.1, W("message", 5) + 0.3)}>your message</Pill>
      <Pill top={1238} color={Q.backup} o={fade(t, W("repair") - 0.1, W("repair") + 0.3)}>repair kit</Pill>
    </AbsoluteFill>
  );
};
