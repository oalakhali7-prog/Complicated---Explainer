import { AbsoluteFill, Easing, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { CameraRig } from "../../components/three/CameraRig";
import { FoldWorld, MOON_POS } from "./FoldWorld";
import { ramp, lerp } from "../../engine/deterministic";
import { FONT_DISPLAY } from "../../config/brand";
import { Note } from "./Overlays";
import { P } from "./palette";
import { CUE } from "./timeline";

const FOLDS: [number, number][] = [[0.25, 0.85], [0.95, 1.55]];

/** Scene 1 (0–4.6 s): a sheet folds twice, then a beam shoots up to the Moon. */
export const S1Hook: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const t = f / fps;
  let k = 0, p = 0;
  FOLDS.forEach(([a, b]) => { if (t >= b) k++; else if (t > a) p = Easing.inOut(Easing.cubic)((t - a) / (b - a)); });
  const up = ramp(f, Math.round(1.7 * fps), Math.round(4.3 * fps), Easing.inOut(Easing.cubic));
  const beam = ramp(f, Math.round(2.0 * fps), Math.round(CUE.moon * fps), Easing.in(Easing.quad));
  const cam: [number, number, number] = [lerp(0, -0.05, up), lerp(0.62, 0.06, up), lerp(0.26, 0.75, up)];
  const tgt: [number, number, number] = [lerp(0, MOON_POS[0], up ** 1.4), lerp(0, MOON_POS[1], up ** 1.4), lerp(0, MOON_POS[2], up ** 1.4)];
  const title = ramp(f, Math.round(1.55 * fps), Math.round(1.95 * fps));
  const moonLbl = ramp(f, Math.round(CUE.moon * fps), Math.round(CUE.moon * fps) + 8);
  return (
    <AbsoluteFill>
      <ThreeCanvas width={width} height={height} camera={{ fov: 46, near: 0.005, far: 2000 }}>
        <CameraRig position={cam} target={tgt} fov={46} near={0.005} far={2000} />
        <FoldWorld k={k} p={p} beam={beam} stars={0.3 + 0.6 * up} />
      </ThreeCanvas>
      <div style={{ position: "absolute", top: 200, width: "100%", textAlign: "center", opacity: title * (1 - moonLbl), transform: `translateY(${(1 - title) * 20}px)` }}>
        <span style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 130, color: P.gold, textShadow: "0 6px 30px rgba(0,0,0,0.7)" }}>× 42 folds</span>
      </div>
      <Note top={210} opacity={moonLbl} color={P.text} size={46}>…reaches the Moon</Note>
      <Note top={280} opacity={moonLbl * 0.9} size={28}>(if it were possible)</Note>
    </AbsoluteFill>
  );
};
