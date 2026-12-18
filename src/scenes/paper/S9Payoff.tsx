import { AbsoluteFill, Easing, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { CameraRig } from "../../components/three/CameraRig";
import { FONT_DISPLAY, FONT_TEXT } from "../../config/brand";
import { ramp, lerp } from "../../engine/deterministic";
import { EarthMoonScene } from "./EarthMoon";
import { SpaceBackdrop } from "./S1Hook";
import { P } from "./palette";
import { CUE } from "./timeline";

const START = 72.25;

/** Scene 9 (72.25–80.5 s): the Moon was never the problem; the paper runs out first. */
export const S9Payoff: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const t = START + f / fps;
  const fr = (s: number) => Math.round((s - START) * fps);
  const lineO = ramp(f, 4, 20);
  const paperO = ramp(f, fr(CUE.paperWas - 0.15), fr(CUE.paperWas + 0.25), Easing.out(Easing.back(1.6)));
  const end = ramp(f, fr(CUE.doubling - 0.2), fr(CUE.doubling + 0.4));
  const pull = ramp(f, 0, fr(76), Easing.inOut(Easing.cubic));
  const bars = [1, 2, 4, 8, 16, 32, 64];
  return (
    <AbsoluteFill>
      <SpaceBackdrop />
      <AbsoluteFill style={{ opacity: lerp(1, 0.3, end) }}>
        <ThreeCanvas width={width} height={height}>
          <CameraRig position={[0, 0.9, lerp(18.5, 20, pull)]} target={[0, 0.9, 0]} fov={40} />
          <EarthMoonScene t={t} columnFrac={0} />
        </ThreeCanvas>
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <line x1={540} x2={540} y1={540} y2={1210} stroke={P.gold} strokeWidth={5} strokeDasharray="4 18" strokeLinecap="round" opacity={lineO} />
        </svg>
        <div style={{ position: "absolute", top: 820, left: 580, opacity: lineO * (1 - paperO * 0.6) * (1 - end), fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 52, color: P.gold }}>384,400 km<div style={{ fontFamily: FONT_TEXT, fontWeight: 500, fontSize: 28, color: P.dim, letterSpacing: 2 }}>average distance</div></div>
        <div style={{ position: "absolute", top: 820, right: 590, textAlign: "right", opacity: paperO * (1 - end), transform: `scale(${lerp(0.7, 1, Math.min(1, paperO))})`, transformOrigin: "right center" }}>
          <div style={{ width: 70, height: 22, background: P.paper, borderRadius: 4, marginLeft: "auto", boxShadow: `0 0 0 3px ${P.paperEdge}` }} />
          <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 52, color: P.coral, marginTop: 14 }}>out of paper</div>
          <div style={{ fontFamily: FONT_TEXT, fontWeight: 500, fontSize: 28, color: P.dim, letterSpacing: 2 }}>after ~7 folds · 1.3 cm</div>
        </div>
      </AbsoluteFill>
      {/* End card: doubling, tiny then huge */}
      <AbsoluteFill style={{ opacity: end }}>
        <div style={{ position: "absolute", top: 300, width: "100%", textAlign: "center" }}>
          <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 130, color: P.gold, lineHeight: 1 }}>Doubling</div>
          <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 500, fontSize: 56, color: P.text, marginTop: 18 }}>tiny at first, then huge</div>
        </div>
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          {bars.map((v, i) => {
            const g = ramp(f, fr(CUE.doubling + 0.2 + i * 0.28), fr(CUE.doubling + 0.5 + i * 0.28), Easing.out(Easing.cubic));
            const h = Math.max(6, (v / 64) * 640 * g);
            const x = 130 + i * 120;
            return <rect key={i} x={x} y={1200 - h} width={90} height={h} rx={6} fill={i === bars.length - 1 ? P.gold : P.paper} opacity={g > 0 ? 1 : 0} />;
          })}
          <line x1={110} x2={970} y1={1202} y2={1202} stroke="#3a4766" strokeWidth={3} />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
