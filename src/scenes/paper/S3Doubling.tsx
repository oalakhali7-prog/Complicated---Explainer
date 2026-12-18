import { AbsoluteFill, Easing, useCurrentFrame, useVideoConfig } from "remotion";
import { Backdrop } from "../../components/effects/Backdrop";
import { ramp } from "../../engine/deterministic";
import { FONT_TEXT } from "../../config/brand";
import { Counter, Note, popAt } from "./Overlays";
import { P } from "./palette";
import { CUE } from "./timeline";

const T0 = 13.0;
// [time a doubling lands, layer count after it]
const STEPS: [number, number][] = [[16.3, 2], [17.85, 4], [18.85, 8], [19.95, 16], [20.55, 32], [21.15, 64], [21.8, 128]];
const PITCH = 6, LINE = 4, BASE = 1180, X0 = 110, W = 460;

/** Scene 3 (13.0–25.5 s): side view; every fold drops a copy of the stack on top. */
export const S3Doubling: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = T0 + f / fps;
  let n = 1, landing = 1, prev = 1;
  STEPS.forEach(([at, c]) => { if (t >= at) { prev = n; n = c; } });
  // the copy falls during the 0.3 s before each landing
  const next = STEPS.find(([at]) => t < at && t > at - 0.3);
  if (next) landing = 1 - (next[0] - t) / 0.3;
  const show = ramp(f, Math.round((CUE.one - T0) * fps) - 8, Math.round((CUE.one - T0) * fps) + 4);
  const lastAt = [...STEPS].reverse().find(([at]) => t >= at)?.[0] ?? 0;
  const pop = popAt(f, Math.round((lastAt - T0) * fps));
  const nb = ramp(f, Math.round((23.7 - T0) * fps), Math.round((23.7 - T0) * fps) + 14, Easing.out(Easing.cubic));
  const lines = [];
  for (let i = 0; i < n; i++) {
    const y = BASE - (i + 1) * PITCH;
    lines.push(<rect key={i} x={X0} y={y} width={W} height={LINE} rx={1.2} fill={i >= prev && t - lastAt < 0.4 ? P.gold : P.paper} />);
  }
  if (next) { // falling copy of the current stack
    const drop = (1 - Easing.in(Easing.quad)(landing)) * 260;
    for (let i = 0; i < n; i++) {
      const y = BASE - (n + i + 1) * PITCH - drop;
      lines.push(<rect key={`c${i}`} x={X0} y={y} width={W} height={LINE} rx={1.2} fill={P.gold} opacity={0.4 + 0.6 * landing} />);
    }
  }
  const H = 128 * PITCH;
  return (
    <AbsoluteFill>
      <Backdrop top={P.bg1} bottom={P.bg0} />
      <Counter label="layers" value={String(n)} pop={pop} opacity={show} />
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <line x1={X0 - 40} y1={BASE + 2} x2={X0 + W + 40} y2={BASE + 2} stroke={P.dim} strokeWidth={2} opacity={0.6} />
        <g opacity={show}>{lines}</g>
        <g opacity={nb}>
          {/* bracket */}
          <path d={`M ${X0 + W + 22} ${BASE - H} h 14 V ${BASE} h -14`} fill="none" stroke={P.gold} strokeWidth={4} />
          <text x={X0 + W + 50} y={BASE - H / 2 - 10} fill={P.gold} fontFamily={FONT_TEXT} fontWeight={700} fontSize={38}>≈ 1.3 cm</text>
        </g>
      </svg>
      <Notebook o={nb} x={X0 + W + 260} top={BASE - H} h={H} />
      <Note top={BASE + 26} opacity={show}>side view · each line is one layer of paper</Note>
    </AbsoluteFill>
  );
};

const Notebook: React.FC<{ o: number; x: number; top: number; h: number }> = ({ o, x, top, h }) => (
  <div style={{ position: "absolute", left: x, top, width: 150, height: h, opacity: o, transform: `translateX(${(1 - o) * 40}px)` }}>
    <div style={{ position: "absolute", inset: 0, borderRadius: 10, background: "linear-gradient(90deg,#2f6f8f,#22566f)", boxShadow: "0 10px 30px rgba(0,0,0,0.5)" }} />
    <div style={{ position: "absolute", left: 10, right: 16, top: 10, bottom: 10, background: "repeating-linear-gradient(#efe6d2 0 4px, #cdbf9f 4px 6px)" }} />
    <div style={{ position: "absolute", top: -58, left: -40, width: 230, textAlign: "center", fontFamily: FONT_TEXT, fontWeight: 600, fontSize: 32, color: P.text }}>notebook</div>
  </div>
);
