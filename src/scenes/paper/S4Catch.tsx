import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Backdrop } from "../../components/effects/Backdrop";
import { ramp, lerp } from "../../engine/deterministic";
import { FONT_DISPLAY, FONT_TEXT } from "../../config/brand";
import { Note } from "./Overlays";
import { P } from "./palette";
import { CUE } from "./timeline";

const T0 = 25.5;
const FOLD_AT = [26.9, 28.74, 30.76, 31.6]; // k = 1..4
const L0 = 880, T_0 = 10; // px, thickness exaggerated (labelled)
const CY = 760;

const Strip: React.FC<{ kf: number; o: number }> = ({ kf, o }) => {
  const len = L0 / 2 ** kf, th = T_0 * 2 ** kf;
  const n = 2 ** Math.round(kf);
  const x = 540 - len / 2, y = CY - th / 2;
  return (
    <g opacity={o}>
      <rect x={x} y={y} width={len} height={th} rx={Math.min(th / 2, 10)} fill={P.paper} />
      {n > 1 && Array.from({ length: n - 1 }, (_, i) => (
        <line key={i} x1={x + 3} x2={x + len - 3} y1={y + (th * (i + 1)) / n} y2={y + (th * (i + 1)) / n} stroke={P.paperEdge} strokeWidth={1.2} />
      ))}
    </g>
  );
};

/** Nested U-shaped layers at a fold: outer layers need a longer arc to get round the bend. */
const FoldEnd: React.FC<{ o: number; arcs: number; scale: number }> = ({ o, arcs, scale }) => {
  const N = 8, g = 22, cx = 700, x0 = 60;
  const paths = [];
  for (let i = 0; i < N; i++) {
    const r = (i + 0.5) * g;
    const straight = `M ${x0} ${CY - r} H ${cx} M ${x0} ${CY + r} H ${cx}`;
    const arc = `M ${cx} ${CY - r} A ${r} ${r} 0 0 1 ${cx} ${CY + r}`;
    const arcLen = Math.PI * r;
    paths.push(
      <g key={i}>
        <path d={straight} stroke={P.paper} strokeWidth={12} strokeLinecap="butt" fill="none" />
        <path d={arc} stroke={P.paper} strokeWidth={12} fill="none" opacity={1 - arcs} />
        <path d={arc} stroke={P.coral} strokeWidth={12} fill="none" strokeDasharray={`${arcLen * arcs} ${arcLen}`} />
      </g>,
    );
  }
  return (
    <g opacity={o} transform={`translate(${540 * (1 - scale)}, ${CY * (1 - scale)}) scale(${scale})`}>
      <defs>
        <linearGradient id="fadeL" x1="0" x2="1"><stop offset="0" stopColor={P.bg1} stopOpacity={1} /><stop offset="1" stopColor={P.bg1} stopOpacity={0} /></linearGradient>
      </defs>
      {paths}
      <rect x={x0 - 2} y={CY - 200} width={180} height={400} fill="url(#fadeL)" />
    </g>
  );
};

/** Scene 4 (25.5–41.9 s): half as long, twice as thick; the bend eats paper; too fat to bend. */
export const S4Catch: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = T0 + f / fps;
  const F = (s: number) => Math.round((s - T0) * fps);
  let kf = 0;
  FOLD_AT.forEach((a) => { kf += Easing.inOut(Easing.cubic)(Math.min(1, Math.max(0, (t - a) / 0.5))); });
  const partA = 1 - ramp(f, F(33.2), F(33.7));
  const partB = ramp(f, F(33.3), F(33.9)) * (1 - ramp(f, F(38.1), F(38.6)));
  const zoomB = lerp(0.85, 1.0, ramp(f, F(33.3), F(37.5), Easing.out(Easing.cubic)));
  const arcs = ramp(f, F(CUE.curve), F(CUE.eats + 0.6), Easing.inOut(Easing.quad));
  const partC = ramp(f, F(38.3), F(38.8));
  const tryBend = ramp(f, F(39.6), F(40.9), Easing.inOut(Easing.quad));
  const fail = ramp(f, F(CUE.toBend - 0.2), F(CUE.toBend + 0.1), Easing.out(Easing.back(2)));
  const intro = ramp(f, 0, 10);
  const lenFrac = 1 / 2 ** kf;
  const fmtFrac = (k: number) => (k < 0.5 ? "1" : `1/${2 ** Math.round(k)}`);
  // part C: a short fat block (two more folds than part A ends on)
  const cLen = (L0 / 16) * 1.5, cTh = T_0 * 16 * 1.5;
  const arrowPath = `M ${540 + cLen / 2 + 30} ${CY - cTh / 2 + 20} Q ${540 + cLen / 2 + 150} ${CY - cTh / 2 - 90} ${540 - 20} ${CY - cTh / 2 - 110}`;
  return (
    <AbsoluteFill>
      <Backdrop top={P.bg1} bottom={P.bg0} />
      {/* part A: readouts */}
      <div style={{ position: "absolute", top: 230, width: "100%", display: "flex", justifyContent: "center", gap: 60, opacity: intro * partA }}>
        <Readout label="length" value={fmtFrac(kf)} color={P.text} />
        <Readout label="thickness" value={`×${2 ** Math.round(kf)}`} color={P.gold} />
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <Strip kf={kf} o={intro * partA} />
        {partA > 0 && (
          <g opacity={intro * partA}>
            <line x1={540 - (L0 * lenFrac) / 2} x2={540 + (L0 * lenFrac) / 2} y1={CY + 120} y2={CY + 120} stroke={P.dim} strokeWidth={3} />
            <line x1={540 - (L0 * lenFrac) / 2} x2={540 - (L0 * lenFrac) / 2} y1={CY + 108} y2={CY + 132} stroke={P.dim} strokeWidth={3} />
            <line x1={540 + (L0 * lenFrac) / 2} x2={540 + (L0 * lenFrac) / 2} y1={CY + 108} y2={CY + 132} stroke={P.dim} strokeWidth={3} />
          </g>
        )}
        <FoldEnd o={partB} arcs={arcs} scale={zoomB} />
        {partB > 0 && (
          <g opacity={partB * arcs}>
            <text x={540} y={CY + 290} textAnchor="middle" fill={P.coral} fontFamily={FONT_DISPLAY} fontWeight={700} fontSize={50}>paper used up by the bend</text>
            <text x={540} y={CY + 345} textAnchor="middle" fill={P.text} fontFamily={FONT_TEXT} fontWeight={500} fontSize={32}>outer layers need a longer way round</text>
          </g>
        )}
        {partC > 0 && (
          <g opacity={partC}>
            <g transform={`rotate(${-8 * Math.sin(tryBend * Math.PI) * (1 - fail * 0.3)} ${540 - cLen / 2} ${CY + cTh / 2})`}>
              <rect x={540 - cLen / 2} y={CY - cTh / 2} width={cLen} height={cTh} rx={6} fill={P.paper} />
              {Array.from({ length: 15 }, (_, i) => (
                <line key={i} x1={540 - cLen / 2 + 2} x2={540 + cLen / 2 - 2} y1={CY - cTh / 2 + (cTh * (i + 1)) / 16} y2={CY - cTh / 2 + (cTh * (i + 1)) / 16} stroke={P.paperEdge} strokeWidth={1} />
              ))}
            </g>
            <path d={arrowPath} fill="none" stroke={P.dim} strokeWidth={6} strokeDasharray="14 10" strokeLinecap="round" pathLength={1} style={{ strokeDasharray: `${tryBend} 1` }} />
            <g opacity={fail} transform={`translate(${540 + 150}, ${CY - cTh / 2 - 60}) scale(${0.6 + 0.4 * fail})`}>
              <circle r={46} fill="rgba(7,11,21,0.8)" stroke={P.red} strokeWidth={6} />
              <path d="M -20 -20 L 20 20 M 20 -20 L -20 20" stroke={P.red} strokeWidth={9} strokeLinecap="round" />
            </g>
            <text x={540} y={CY + cTh / 2 + 90} textAnchor="middle" fill={P.text} fontFamily={FONT_DISPLAY} fontWeight={700} fontSize={52}>too short, too thick</text>
          </g>
        )}
      </svg>
      <Note top={1240} opacity={intro * Math.max(partA, partC)}>side view · thickness exaggerated</Note>
    </AbsoluteFill>
  );
};

const Readout: React.FC<{ label: string; value: string; color: string }> = ({ label, value, color }) => (
  <div style={{ textAlign: "center", minWidth: 300 }}>
    <div style={{ fontFamily: FONT_TEXT, fontWeight: 500, fontSize: 34, color: P.dim, letterSpacing: 6, textTransform: "uppercase" }}>{label}</div>
    <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 120, color, lineHeight: 1.05 }}>{value}</div>
  </div>
);
