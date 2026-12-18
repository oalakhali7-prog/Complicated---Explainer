import { AbsoluteFill, Easing, useCurrentFrame, useVideoConfig } from "remotion";
import { Tag } from "../../components/typography/Tag";
import { FONT_DISPLAY, FONT_TEXT } from "../../config/brand";
import { clamp01, ramp } from "../../engine/deterministic";
import { SpaceBackdrop } from "./S1Hook";
import { P } from "./palette";
import { CUE } from "./timeline";

const START = 48.1;
const N = 8, R0 = 16, GAP = 15, LTOT = 1260;
const BX = 700, BY = 720;
const SPLIT = 56.0; // switch to the bar chart

/** Scene 7 (48.1–60.45 s): the outside of a fold wraps the long way round; each extra fold needs ~4x the paper. */
export const S7Curve: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fr = (s: number) => Math.round((s - START) * fps);
  const draw = ramp(f, fr(49.7), fr(51.2), Easing.inOut(Easing.cubic));
  const wrapHi = ramp(f, fr(CUE.wrap - 0.2), fr(CUE.wrap + 0.3));
  const eatHi = ramp(f, fr(CUE.curve - 0.1), fr(CUE.curve + 0.4));
  const partA = 1 - ramp(f, fr(SPLIT - 0.2), fr(SPLIT + 0.3));
  const partB = ramp(f, fr(SPLIT + 0.1), fr(SPLIT + 0.5));
  const outerArm = (LTOT - Math.PI * (R0 + (N - 1) * GAP)) / 2;
  const innerArm = (LTOT - Math.PI * R0) / 2;

  const bars = [1, 4, 16, 64];
  const barT = [56.55, 57.2, 57.85, 58.5];
  const maxH = 700, base = 1190;
  return (
    <AbsoluteFill>
      <SpaceBackdrop />
      {/* Part A: cross-section of a folded stack */}
      <AbsoluteFill style={{ opacity: partA }}>
        <div style={{ position: "absolute", top: 240, width: "100%", textAlign: "center", fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 70, color: P.text, opacity: ramp(f, 0, 12) }}>A fold, cut open</div>
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          {Array.from({ length: N }, (_, i) => {
            const r = R0 + i * GAP;
            const arm = (LTOT - Math.PI * r) / 2;
            const outer = i === N - 1;
            const d = `M ${BX - arm} ${BY - r} L ${BX} ${BY - r} A ${r} ${r} 0 0 1 ${BX} ${BY + r} L ${BX - arm} ${BY + r}`;
            const color = outer ? (wrapHi > 0 ? P.gold : P.paper) : P.paper;
            return <path key={i} d={d} fill="none" stroke={color} strokeWidth={outer ? 10 : 8} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} opacity={outer ? 1 : 0.85 - 0.25 * wrapHi} />;
          })}
          {/* the curved part of the outer layer */}
          <path d={`M ${BX} ${BY - R0 - (N - 1) * GAP} A ${R0 + (N - 1) * GAP} ${R0 + (N - 1) * GAP} 0 0 1 ${BX} ${BY + R0 + (N - 1) * GAP}`} fill="none" stroke={P.coral} strokeWidth={14} strokeLinecap="round" opacity={eatHi} />
          {/* short-arm bracket: outer layer ends early */}
          <g opacity={eatHi} stroke={P.coral} strokeWidth={5} fill="none">
            <path d={`M ${BX - innerArm} ${BY + R0 + (N - 1) * GAP + 50} V ${BY + R0 + (N - 1) * GAP + 70} H ${BX - outerArm} V ${BY + R0 + (N - 1) * GAP + 50}`} />
          </g>
        </svg>
        <div style={{ position: "absolute", top: BY + R0 + (N - 1) * GAP + 85, left: BX - innerArm - 20, width: innerArm - outerArm + 40, textAlign: "center", opacity: eatHi, fontFamily: FONT_TEXT, fontWeight: 700, fontSize: 34, color: P.coral, lineHeight: 1.15 }}>used up by<br />the curve</div>
        <div style={{ position: "absolute", top: BY - 30, left: BX + R0 + N * GAP + 10, opacity: wrapHi, fontFamily: FONT_TEXT, fontWeight: 700, fontSize: 34, color: P.gold, lineHeight: 1.15 }}>outside<br />goes the<br />long way</div>
      </AbsoluteFill>
      {/* Part B: paper needed per fold */}
      <AbsoluteFill style={{ opacity: partB }}>
        <div style={{ position: "absolute", top: 240, width: "100%", textAlign: "center", fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 70, color: P.text }}>Paper needed</div>
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <line x1={110} x2={970} y1={base} y2={base} stroke="#3a4766" strokeWidth={3} />
          {bars.map((v, i) => {
            const g = ramp(f, fr(barT[i]), fr(barT[i] + 0.45), Easing.out(Easing.cubic));
            const h = Math.max(4, (v / 64) * maxH * g);
            const x = 170 + i * 210;
            return (
              <g key={i} opacity={clamp01(g * 4)}>
                <rect x={x} y={base - h} width={150} height={h} rx={8} fill={i === 3 ? P.coral : P.paper} />
                <text x={x + 75} y={base + 52} textAnchor="middle" fontFamily="Space Grotesk" fontWeight={700} fontSize={40} fill={P.text}>{9 + i}</text>
                {i > 0 && <text x={x - 30} y={base - h - 24} textAnchor="middle" fontFamily="Space Grotesk" fontWeight={700} fontSize={48} fill={P.gold}>×4</text>}
              </g>
            );
          })}
          <text x={540} y={base + 105} textAnchor="middle" fontFamily="Inter" fontWeight={500} fontSize={30} letterSpacing={4} fill={P.dim}>FOLD NUMBER</text>
        </svg>
      </AbsoluteFill>
      <Tag top={130} opacity={partA}>Simplified cross-section</Tag>
      <Tag top={130} opacity={partB}>Folding one way · Gallivan's formula</Tag>
    </AbsoluteFill>
  );
};
