import { AbsoluteFill, Easing, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { CameraRig } from "../../components/three/CameraRig";
import { StudioEnvironment } from "../../components/three/Environment";
import { Tag } from "../../components/typography/Tag";
import { FONT_DISPLAY, FONT_TEXT } from "../../config/brand";
import { ramp, lerp } from "../../engine/deterministic";
import { FoldingSheet, sheetDims } from "./FoldingSheet";
import { SpaceBackdrop } from "./S1Hook";
import { P } from "./palette";

const START = 11.3;
/** Fold windows in narration seconds; each ends on its spoken layer count. */
export const FOLDS: [number, number][] = [
  [11.95, 12.95], [14.15, 15.0], [15.25, 15.95], [16.1, 16.6], [16.88, 17.56],
];
const W = 6, D = 4.24, d = 0.034;

export const foldState = (t: number, folds = FOLDS) => {
  let k = 0, p = 0;
  for (const [a, b] of folds) {
    if (t >= b) { k++; continue; }
    if (t > a) p = Easing.inOut(Easing.cubic)((t - a) / (b - a));
    break;
  }
  return { k, p };
};

/** Scene 3 (11.3–20.8 s): fold, fold, fold. Every fold doubles the stack. */
export const S3Fold: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const t = START + f / fps;
  const { k, p } = foldState(t);
  const layers = Math.pow(2, k);
  // Frame the stack: size follows the (continuous) fold state.
  const kc = k + p;
  const dimsA = sheetDims(k, W, D), dimsB = sheetDims(k + 1, W, D);
  const span = Math.max(lerp(Math.max(dimsA.x, dimsA.z), Math.max(dimsB.x, dimsB.z), p), Math.pow(2, kc) * d * 1.6);
  const dist = 1.5 + span * 3.4;
  const ang = 0.55 + (f / fps) * 0.09;
  const elev = 0.62;
  const cam: [number, number, number] = [Math.sin(ang) * dist * Math.cos(elev), Math.sin(elev) * dist, Math.cos(ang) * dist * Math.cos(elev)];
  const lastFold = FOLDS[FOLDS.length - 1][1];
  const x2 = ramp(f, Math.round((19.3 - START) * fps), Math.round((19.7 - START) * fps), Easing.out(Easing.back(2)));
  const pop = (i: number) => { const tb = FOLDS[i - 1]?.[1] ?? 0; return i === 0 ? 0 : Math.max(0, 1 - (t - tb) / 0.3); };
  const scale = 1 + 0.12 * pop(k);
  const intro = ramp(f, 0, 10);
  return (
    <AbsoluteFill>
      <SpaceBackdrop />
      <ThreeCanvas width={width} height={height}>
        <CameraRig position={[cam[0], cam[1] - span * 0.18, cam[2]]} target={[0, -span * 0.18, 0]} fov={34} />
        <StudioEnvironment intensity={0.35} />
        <ambientLight intensity={0.25} />
        <directionalLight position={[-4, 7, 5]} intensity={2.0} color="#fff3dd" />
        <directionalLight position={[5, 2, -5]} intensity={0.9} color="#7f9cff" />
        <FoldingSheet k={k} p={p} W={W} D={D} d={d} />
      </ThreeCanvas>
      <div style={{ position: "absolute", top: 230, width: "100%", textAlign: "center", opacity: intro }}>
        <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 210, lineHeight: 1, color: P.gold, transform: `scale(${scale})`, fontVariantNumeric: "tabular-nums" }}>{layers}</div>
        <div style={{ fontFamily: FONT_TEXT, fontWeight: 500, fontSize: 40, letterSpacing: 6, textTransform: "uppercase", color: P.dim, marginTop: 6 }}>{layers === 1 ? "layer" : "layers"}</div>
      </div>
      <div style={{ position: "absolute", top: 1150, width: "100%", textAlign: "center", opacity: t > lastFold ? x2 : 0, transform: `scale(${lerp(0.6, 1, x2)})` }}>
        <span style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 84, color: P.ink0, background: P.gold, padding: "4px 34px", borderRadius: 18 }}>×2 every fold</span>
      </div>
      <Tag top={130}>Thickness exaggerated</Tag>
    </AbsoluteFill>
  );
};
