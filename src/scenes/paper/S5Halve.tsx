import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_DISPLAY, FONT_TEXT } from "../../config/brand";
import { clamp01, ramp } from "../../engine/deterministic";
import { foldState } from "./S3Fold";
import { sheetDims } from "./FoldingSheet";
import { SpaceBackdrop } from "./S1Hook";
import { P } from "./palette";
import { CUE } from "./timeline";

const START = 32.85;
const FOLDS: [number, number][] = [34.3, 35.15, 36.0, 36.85, 37.7, 38.55].map((a) => [a, a + 0.55]);
const W = 480, D = 340; // top view px (A4 proportion)
const LAYER = 3.4; // side view px per layer

const PanelTitle: React.FC<{ x: number; text: string; sub: string; color: string; hi: number }> = ({ x, text, sub, color, hi }) => (
  <div style={{ position: "absolute", top: 1010, left: x - 260, width: 520, textAlign: "center" }}>
    <div style={{ fontFamily: FONT_TEXT, fontWeight: 500, fontSize: 30, letterSpacing: 4, textTransform: "uppercase", color: P.dim }}>{sub}</div>
    <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 76, color, transform: `scale(${1 + 0.15 * hi})`, textShadow: hi > 0 ? `0 0 ${30 * hi}px ${color}` : undefined }}>{text}</div>
  </div>
);

/** Scene 5 (32.85–40.5 s): each fold doubles the thickness AND halves the size. */
export const S5Halve: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = START + f / fps;
  const { k, p } = foldState(t, FOLDS);
  const { x: X, z: Z } = sheetDims(k, W, D);
  const alongX = k % 2 === 0;
  const N = Math.pow(2, k);
  const intro = ramp(f, 0, 12);
  const hiThick = clamp01(1 - Math.abs(t - CUE.thicker - 0.2) / 0.5);
  const hiSmall = clamp01(1 - Math.abs(t - CUE.smaller - 0.2) / 0.5);

  // --- top view (size) centred at (300, 640)
  const cx = 300, cy = 640;
  const shift = (alongX ? X : Z) / 4 * p;
  const top = (() => {
    if (p <= 0) return <rect x={cx - X / 2} y={cy - Z / 2} width={X} height={Z} fill={P.paper} stroke={P.paperEdge} strokeWidth={3} />;
    if (alongX) {
      const ox = cx + shift;
      return (
        <g>
          <rect x={ox - X / 2} y={cy - Z / 2} width={X / 2} height={Z} fill={P.paper} stroke={P.paperEdge} strokeWidth={3} />
          <g transform={`translate(${ox} 0) scale(${1 - 2 * p} 1)`}>
            <rect x={0} y={cy - Z / 2} width={X / 2} height={Z} fill={p > 0.5 ? P.paperShade : P.paper} stroke={P.paperEdge} strokeWidth={3} />
          </g>
        </g>
      );
    }
    const oy = cy + shift;
    return (
      <g>
        <rect x={cx - X / 2} y={oy - Z / 2} width={X} height={Z / 2} fill={P.paper} stroke={P.paperEdge} strokeWidth={3} />
        <g transform={`translate(0 ${oy}) scale(1 ${1 - 2 * p})`}>
          <rect x={cx - X / 2} y={0} width={X} height={Z / 2} fill={p > 0.5 ? P.paperShade : P.paper} stroke={P.paperEdge} strokeWidth={3} />
        </g>
      </g>
    );
  })();

  // --- side view (thickness) at x 800, sitting on a line at y 900
  const sx = 800, base = 900;
  const wNow = X + (alongX ? -X / 2 : 0) * p; // width seen from the side
  const thick = N * LAYER * (1 + p);
  return (
    <AbsoluteFill>
      <SpaceBackdrop />
      <div style={{ position: "absolute", top: 230, width: "100%", textAlign: "center", fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 72, color: P.text, opacity: intro }}>Every fold…</div>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        {top}
        <line x1={560} x2={560} y1={420} y2={960} stroke="#2c3656" strokeWidth={3} />
        <line x1={sx - 210} x2={sx + 210} y1={base + 2} y2={base + 2} stroke="#3a4766" strokeWidth={3} />
        <rect x={sx - Math.min(wNow, 400) / 2} y={base - thick} width={Math.min(wNow, 400)} height={thick} fill={P.paper} stroke={P.paperEdge} strokeWidth={2} />
        {N <= 32 && Array.from({ length: N * (p > 0 ? 2 : 1) - 1 }, (_, i) => (
          <line key={i} x1={sx - Math.min(wNow, 400) / 2} x2={sx + Math.min(wNow, 400) / 2} y1={base - (i + 1) * LAYER} y2={base - (i + 1) * LAYER} stroke={P.paperEdge} strokeWidth={1} opacity={0.5} />
        ))}
        <text x={sx} y={460} textAnchor="middle" fontFamily="Inter" fontWeight={500} fontSize={28} letterSpacing={4} fill={P.dim}>SIDE VIEW</text>
        <text x={cx} y={460} textAnchor="middle" fontFamily="Inter" fontWeight={500} fontSize={28} letterSpacing={4} fill={P.dim}>FROM ABOVE</text>
      </svg>
      <PanelTitle x={300} sub="size" text="÷ 2" color={P.coral} hi={hiSmall} />
      <PanelTitle x={800} sub="thickness" text="× 2" color={P.gold} hi={hiThick} />
      <div style={{ position: "absolute", top: 1190, width: "100%", textAlign: "center", fontFamily: FONT_TEXT, fontWeight: 500, fontSize: 34, color: P.dim, letterSpacing: 3 }}>FOLD {k + (p > 0.5 ? 1 : 0)}</div>
    </AbsoluteFill>
  );
};

