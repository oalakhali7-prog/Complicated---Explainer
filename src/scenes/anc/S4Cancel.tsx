import { AbsoluteFill, Easing } from "remotion";
import { lerp, ramp } from "../../engine/deterministic";
import { AirDots } from "./AirDots";
import { Bg } from "./Bg";
import { P } from "./palette";
import { CUE } from "./timeline";
import { useScene } from "./useScene";
import { Baseline, SvgLabel, WaveLine, wavePath } from "./waves";

const X0 = 90, X1 = 990, SCAN = 540, PERIOD = 420, AMP = 105;

/**
 * Push/pull, then the two waves meet and cancel. The value of the noise at the
 * scanner follows the narration: push (crest) → pull (trough).
 */
export const S4Cancel: React.FC = () => {
  const { f, at, T } = useScene("s4-cancel");
  const k = (2 * Math.PI) / PERIOD;
  // phase at the scanner: π/2 (push) until "where the noise pulls", then 3π/2 (pull); then free running
  const toPull = ramp(f, at(CUE.where2) - 4, at(CUE.pull2), Easing.inOut(Easing.cubic));
  const run = Math.max(0, T - CUE.speaker) * 2 * Math.PI * 0.5;
  const th = Math.PI / 2 + Math.PI * toPull + run; // θ at scanner
  const noise = (x: number) => AMP * Math.sin(k * (x - SCAN) + th);
  const merge = ramp(f, at(CUE.plays), at(CUE.meet), Easing.inOut(Easing.cubic));
  const yN = lerp(450, 640, merge), yC = lerp(830, 640, merge);
  const cancel = ramp(f, at(CUE.cancel) - 8, at(CUE.cancel) + 10);
  const sumIn = ramp(f, at(CUE.meet) + 2, at(CUE.meet) + 14);
  const arrowsO = ramp(f, at(CUE.push1) - 6, at(CUE.push1) + 6) * (1 - ramp(f, at(CUE.speaker) - 10, at(CUE.speaker)));
  const valN = Math.sin(th);
  const pushTxt = (v: number) => (v > 0 ? "PUSH" : "PULL");
  const air = ramp(f, at(CUE.speaker) + 6, at(CUE.speaker) + 22);
  const still = ramp(f, at(CUE.cancel), at(CUE.air) + 20, Easing.inOut(Easing.quad));
  const quiet = ramp(f, at(CUE.quiet) - 4, at(CUE.quiet) + 14);
  const titleO = ramp(f, 0, 12) * (1 - merge);
  return (
    <AbsoluteFill>
      <Bg tint={P.copy} tintOpacity={0.5 * quiet} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <SvgLabel x={X0} y={yN - AMP - 34} text="noise" color={P.noise} size={36} anchor="start" opacity={titleO} />
        <SvgLabel x={X0} y={yC - AMP - 34} text="flipped copy" color={P.copy} size={36} anchor="start" opacity={titleO} />
        <Baseline x0={X0} x1={X1} y={yN} opacity={1 - merge} />
        <Baseline x0={X0} x1={X1} y={yC} opacity={1 - merge} />
        <WaveLine d={wavePath(X0, X1, yN, noise, 3)} color={P.noise} width={9} opacity={1 - 0.75 * cancel} />
        <WaveLine d={wavePath(X0, X1, yC, (x) => -noise(x), 3)} color={P.copy} width={9} opacity={1 - 0.75 * cancel} />
        {/* the sum: what actually reaches your ear (exactly flat when the copy is perfect) */}
        <g opacity={sumIn}>
          <line x1={X0} x2={X1} y1={640} y2={640} stroke={P.quiet} strokeWidth={10 * (0.4 + 0.6 * cancel)} strokeLinecap="round" />
          <SvgLabel x={540} y={640 - AMP - 60} text="noise + flipped copy" color={P.quiet} size={40} opacity={cancel} />
        </g>
        {/* scanner + push/pull arrows */}
        <g opacity={arrowsO}>
          <line x1={SCAN} x2={SCAN} y1={300} y2={960} stroke={P.accent} strokeWidth={3} strokeDasharray="6 10" />
          <Arrow x={SCAN} y={yN} v={valN} color={P.noise} />
          <Arrow x={SCAN} y={yC} v={-valN} color={P.copy} />
          <SvgLabel x={SCAN + 46} y={yN - valN * AMP * 0.5 + 12} text={pushTxt(valN)} color={P.noise} size={44} anchor="start" />
          <SvgLabel x={SCAN + 46} y={yC + valN * AMP * 0.5 + 12} text={pushTxt(-valN)} color={P.copy} size={44} anchor="start" />
        </g>
        {/* the air right by your ear */}
        <g opacity={air}>
          <rect x={60} y={960} width={960} height={250} rx={30} fill="rgba(10,14,26,0.6)" stroke={P.line} strokeWidth={3} />
          <AirDots y0={1000} y1={1170} x0={90} x1={990} period={PERIOD} phase={-th + k * SCAN} amp={26 * (1 - 0.94 * still)} T={T} tint={1 - still} />
          <SvgLabel x={540} y={1250} text={still > 0.6 ? "the air by your ear: barely moving" : "the air by your ear"} color={still > 0.6 ? P.quiet : P.dim} size={34} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

const Arrow: React.FC<{ x: number; y: number; v: number; color: string }> = ({ x, y, v, color }) => {
  const len = v * 95;
  const tip = y - len;
  const dir = Math.sign(len) || 1;
  return (
    <g>
      <circle cx={x} cy={tip} r={13} fill={color} />
      <line x1={x} x2={x} y1={y} y2={tip + dir * 14} stroke={color} strokeWidth={7} />
      {Math.abs(len) > 20 && <path d={`M ${x - 16} ${tip + dir * 30} L ${x} ${tip + dir * 8} L ${x + 16} ${tip + dir * 30}`} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" />}
    </g>
  );
};
