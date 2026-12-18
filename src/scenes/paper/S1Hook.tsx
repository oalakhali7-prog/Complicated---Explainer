import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { CameraRig } from "../../components/three/CameraRig";
import { Tag } from "../../components/typography/Tag";
import { FONT_DISPLAY, FONT_TEXT } from "../../config/brand";
import { ramp, lerp } from "../../engine/deterministic";
import { EarthMoonScene, fmtHeight, stackHeight } from "./EarthMoon";
import { P } from "./palette";
import { CUE } from "./timeline";

export const SpaceBackdrop: React.FC = () => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse 120% 80% at 50% 40%, ${P.ink1} 0%, ${P.ink0} 72%)` }} />
);

/** Big fold counter used in several scenes. */
export const FoldCounter: React.FC<{ k: number; color?: string; height?: string; top?: number; left?: number; label?: string; opacity?: number }> = ({ k, color = P.gold, height, top = 300, left = 80, label = "Folds", opacity = 1 }) => (
  <div style={{ position: "absolute", top, left, opacity }}>
    <div style={{ fontFamily: FONT_TEXT, fontWeight: 500, fontSize: 30, letterSpacing: 4, textTransform: "uppercase", color: P.dim }}>{label}</div>
    <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 150, lineHeight: 1, color, fontVariantNumeric: "tabular-nums", textShadow: "0 4px 30px rgba(0,0,0,0.6)" }}>{k}</div>
    {height && <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 500, fontSize: 40, color: P.text, marginTop: 8 }}>{height}</div>}
  </div>
);

/** Scene 1 (0–7.7 s): 42 folds reach the Moon… so why do people stop at about 7? */
export const S1Hook: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const t = f / fps;
  // Fold count climbs steadily; the column only becomes visible in the last few folds.
  const kUp = interpolate(t, [0.4, CUE.moon1 - 0.05], [0, 42], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.quad) });
  const back = ramp(f, Math.round(CUE.soWhy * fps), Math.round((CUE.soWhy + 0.9) * fps), Easing.inOut(Easing.cubic));
  const k = lerp(kUp, 7, back);
  const kShown = Math.floor(k + 1e-6);
  const frac = Math.pow(2, k - 42);
  const glow = ramp(f, Math.round(CUE.moon1 * fps) - 3, Math.round(CUE.moon1 * fps) + 4) * (1 - back);
  const camP = ramp(f, 0, Math.round(4 * fps), Easing.inOut(Easing.cubic));
  const seven = ramp(f, Math.round((CUE.soWhy + 0.6) * fps), Math.round((CUE.soWhy + 1.0) * fps), Easing.out(Easing.back(1.8)));
  const stuck = ramp(f, Math.round(CUE.seven * fps) - 12, Math.round(CUE.seven * fps));
  const isSeven = back > 0.98;
  return (
    <AbsoluteFill>
      <SpaceBackdrop />
      <ThreeCanvas width={width} height={height}>
        <CameraRig position={[0.6 * (1 - camP), lerp(-1.6, 0.9, camP), lerp(15.5, 20, camP)]} target={[0, lerp(-1.4, 0.9, camP), 0]} fov={40} />
        <EarthMoonScene t={t} columnFrac={frac} glow={glow} />
      </ThreeCanvas>
      <FoldCounter k={kShown} color={isSeven ? P.coral : P.gold} height={fmtHeight(stackHeight(k))} top={560} left={70} />
      <Tag top={120} opacity={ramp(f, 6, 20)}>Not to scale</Tag>
      <div style={{ position: "absolute", top: 560, right: 70, textAlign: "right", opacity: seven, transform: `scale(${lerp(1.3, 1, seven)})`, transformOrigin: "right center" }}>
        <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 64, color: P.coral, lineHeight: 1.05 }}>Real life:</div>
        <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 64, color: P.text, lineHeight: 1.05 }}>stuck at ~7</div>
        <div style={{ height: 6, marginTop: 14, marginLeft: "auto", width: `${stuck * 100}%`, background: P.coral, borderRadius: 3 }} />
      </div>
    </AbsoluteFill>
  );
};
