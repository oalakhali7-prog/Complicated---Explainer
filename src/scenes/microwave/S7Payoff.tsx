import { AbsoluteFill, Easing, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { Microwave } from "../../components/three/Microwave";
import { CameraRig } from "../../components/three/CameraRig";
import { StudioEnvironment } from "../../components/three/Environment";
import { Backdrop } from "../../components/effects/Backdrop";
import { C, FONT_DISPLAY, FONT_TEXT } from "../../config/brand";
import { lerp, ramp } from "../../engine/deterministic";
import { CUE } from "./timeline";

/** Scene 7 (60.35–69.33 s): back to the oven. Not tuned to water, and that's lucky. */
export const S7Payoff: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const s0 = Math.round(60.35 * fps);
  const at = (sec: number) => Math.round(sec * fps) - s0;
  const t = f / fps;
  const pull = ramp(f, 0, 270, Easing.inOut(Easing.sin));
  const done = f >= at(CUE.end);
  const glow = 1 - ramp(f, at(CUE.end), at(CUE.end) + 6);
  const l1 = ramp(f, at(CUE.notTuned), at(CUE.notTuned) + 12);
  const l2 = ramp(f, at(CUE.scorch), at(CUE.scorch) + 14);
  return (
    <AbsoluteFill>
      <Backdrop warm={0.3 * glow} />
      <ThreeCanvas width={width} height={height}>
        <CameraRig position={[lerp(-0.9, -1.8, pull), lerp(0.6, 1.6, pull), lerp(11.6, 13.2, pull)]} target={[0.15, -0.9, 0]} fov={50} />
        <StudioEnvironment intensity={0.55} />
        <ambientLight intensity={0.15} />
        <directionalLight position={[-4, 6, 6]} intensity={1.6} color="#dfe8ff" />
        <directionalLight position={[6, 2, -4]} intensity={2.2} color="#4cc9f0" />
        <Microwave glow={glow} plateAngle={1.5 + t * 0.9 * glow} display={done ? "0:00" : "0:01"} />
      </ThreeCanvas>
      <div style={{ position: "absolute", top: 240, width: "100%", textAlign: "center" }}>
        <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 84, color: C.text, opacity: l1, transform: `translateY(${(1 - l1) * 16}px)` }}>
          Not tuned to water.
        </div>
        <div style={{ marginTop: 26, fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 84, color: C.accent, opacity: l2, transform: `translateY(${(1 - l2) * 16}px)` }}>
          A lucky mismatch.
        </div>
        <div style={{ marginTop: 22, fontFamily: FONT_TEXT, fontWeight: 500, fontSize: 34, color: C.dim, opacity: l2 }}>
          2.45 GHz oven · water’s peak ≈ 20 GHz
        </div>
      </div>
    </AbsoluteFill>
  );
};
