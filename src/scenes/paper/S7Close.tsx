import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Backdrop } from "../../components/effects/Backdrop";
import { ramp } from "../../engine/deterministic";
import { FONT_DISPLAY, FONT_TEXT } from "../../config/brand";
import { P, SHEET_M } from "./palette";

const T0 = 61.17;
const X0 = 150, X1 = 950, Y0 = 1150, Y1 = 470; // plot box
const NMAX = 42, HMAX = SHEET_M * 2 ** 42; // ≈ 440,000 km
const xOf = (n: number) => X0 + ((X1 - X0) * n) / NMAX;
const yOf = (h: number) => Y0 - ((Y0 - Y1) * h) / HMAX;
// pen position over time: slow and flat for a long time, then the last folds shoot up
const PEN: [number, number][] = [[61.5, 0], [65.6, 37], [66.5, 40], [67.4, 42]];

/** Scene 7 (61.2–69.6 s): height vs folds on a plain (linear) scale. */
export const S7Close: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = T0 + f / fps;
  const pen = interpolate(t, PEN.map((p) => p[0]), PEN.map((p) => p[1]), { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const intro = ramp(f, 0, 14);
  const pts: string[] = [];
  for (let n = 0; n <= pen + 1e-6; n += 0.1) pts.push(`${xOf(n).toFixed(1)},${yOf(SHEET_M * 2 ** n).toFixed(1)}`);
  pts.push(`${xOf(pen).toFixed(1)},${yOf(SHEET_M * 2 ** pen).toFixed(1)}`);
  const hy = yOf(SHEET_M * 2 ** pen);
  const moonLine = yOf(384.4e6);
  const done = ramp(f, Math.round((67.5 - T0) * fps), Math.round((67.9 - T0) * fps), Easing.out(Easing.cubic));
  return (
    <AbsoluteFill>
      <Backdrop top={P.bg1} bottom={P.bg0} />
      <div style={{ position: "absolute", top: 200, width: "100%", textAlign: "center", opacity: intro, fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 96, color: P.text }}>Doubling</div>
      <svg width={1080} height={1920} style={{ position: "absolute", opacity: intro }}>
        <line x1={X0} y1={Y0} x2={X1 + 10} y2={Y0} stroke={P.dim} strokeWidth={3} />
        <line x1={X0} y1={Y0} x2={X0} y2={Y1 - 30} stroke={P.dim} strokeWidth={3} />
        {[0, 10, 20, 30, 42].map((n) => (
          <g key={n}>
            <line x1={xOf(n)} x2={xOf(n)} y1={Y0} y2={Y0 + 14} stroke={P.dim} strokeWidth={3} />
            <text x={xOf(n)} y={Y0 + 52} textAnchor="middle" fill={P.dim} fontFamily={FONT_TEXT} fontWeight={500} fontSize={30}>{n}</text>
          </g>
        ))}
        <text x={(X0 + X1) / 2} y={Y0 + 100} textAnchor="middle" fill={P.text} fontFamily={FONT_TEXT} fontWeight={600} fontSize={32}>folds</text>
        <text x={X0 - 24} y={Y1 - 50} fill={P.text} fontFamily={FONT_TEXT} fontWeight={600} fontSize={32}>height</text>
        <line x1={X0} x2={X1} y1={moonLine} y2={moonLine} stroke={P.moon} strokeWidth={2} strokeDasharray="10 10" opacity={0.6} />
        <text x={X0 + 14} y={moonLine - 14} fill={P.moon} fontFamily={FONT_TEXT} fontWeight={500} fontSize={28} opacity={0.85}>the Moon</text>
        <polyline points={pts.join(" ")} fill="none" stroke={P.gold} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" />
        <circle cx={xOf(pen)} cy={hy} r={13} fill={P.gold} />
        <circle cx={xOf(pen)} cy={hy} r={26} fill={P.gold} opacity={0.25} />
        <text x={Math.min(xOf(pen), X1 - 10) - 24} y={hy - 34} textAnchor="end" fill={P.gold} fontFamily={FONT_DISPLAY} fontWeight={700} fontSize={44} opacity={pen > 39 ? 1 : 0}>
          {`≈ ${Math.round((SHEET_M * 2 ** pen) / 1000).toLocaleString("en-US")} km`}
        </text>
        <text x={xOf(pen) + 22} y={hy - 26} fill={P.text} fontFamily={FONT_TEXT} fontWeight={600} fontSize={30} opacity={pen > 2 && pen < 37 ? 1 : 0}>
          {`${pen < 23 ? "still flat" : "still tiny"}`}
        </text>
      </svg>
      <div style={{ position: "absolute", top: 340, width: "100%", textAlign: "center", opacity: done, fontFamily: FONT_TEXT, fontWeight: 500, fontSize: 34, color: P.dim }}>tiny for a long time… then huge</div>
    </AbsoluteFill>
  );
};
