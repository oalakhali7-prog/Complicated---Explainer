import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { Microwave } from "../../components/three/Microwave";
import { CameraRig } from "../../components/three/CameraRig";
import { StudioEnvironment } from "../../components/three/Environment";
import { Backdrop } from "../../components/effects/Backdrop";
import { C, FONT_DISPLAY } from "../../config/brand";
import { ramp, lerp } from "../../engine/deterministic";
import { CUE } from "./timeline";

/** Scene 1 (0–5.75 s): the myth. Push in on a running oven; strike the claim. */
export const S1Hook: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const t = f / fps;
  const p = ramp(f, 0, 190, Easing.out(Easing.cubic));
  const strikeF = Math.round(CUE.itIsnt * fps);
  const strike = ramp(f, strikeF, strikeF + 7, Easing.out(Easing.quad));
  const titleIn = ramp(f, 2, 16);
  const mythIn = ramp(f, strikeF + 4, strikeF + 12, Easing.out(Easing.back(2)));
  const secs = Math.max(0, 90 - Math.floor(t));
  return (
    <AbsoluteFill>
      <Backdrop warm={0.25} />
      <ThreeCanvas width={width} height={height}>
        <CameraRig position={[lerp(3.4, 1.2, p), lerp(2.4, 1.1, p), lerp(14.5, 11.2, p)]} target={[0, -0.9, 0]} fov={50} />
        <StudioEnvironment intensity={0.55} />
        <ambientLight intensity={0.15} />
        <directionalLight position={[-4, 6, 6]} intensity={1.6} color="#dfe8ff" />
        <directionalLight position={[6, 2, -4]} intensity={2.2} color="#4cc9f0" />
        <Microwave glow={1} plateAngle={t * 0.9} display={`${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}`} />
      </ThreeCanvas>
      <div style={{ position: "absolute", top: 250, width: "100%", textAlign: "center", opacity: titleIn, transform: `translateY(${(1 - titleIn) * 20}px)` }}>
        <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 500, fontSize: 40, color: C.dim, letterSpacing: 4, textTransform: "uppercase" }}>The usual explanation</div>
        <div style={{ position: "relative", display: "inline-block", marginTop: 18, fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 100, color: C.text, lineHeight: 1.05 }}>
          “Tuned to water”
          <div style={{ position: "absolute", left: -12, top: "54%", height: 10, width: `calc((100% + 24px) * ${strike})`, opacity: strike > 0 ? 1 : 0, background: C.red, borderRadius: 5, boxShadow: "0 0 18px rgba(255,77,77,0.7)", transform: "rotate(-3deg)" }} />
        </div>
        <div style={{ marginTop: 26, opacity: mythIn, transform: `scale(${interpolate(mythIn, [0, 1], [1.4, 1])})` }}>
          <span style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 52, color: C.red, letterSpacing: 10, border: `4px solid ${C.red}`, padding: "6px 22px 6px 32px", borderRadius: 10 }}>MYTH</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
