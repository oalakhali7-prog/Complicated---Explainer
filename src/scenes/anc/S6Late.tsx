import { AbsoluteFill, Easing } from "remotion";
import { lerp, ramp } from "../../engine/deterministic";
import { Bg, Title } from "./Bg";
import { P } from "./palette";
import { CUE } from "./timeline";
import { useScene } from "./useScene";
import { SvgLabel } from "./waves";
import { DELAY, Legend, OAMP, OX0, Overlay, crestX } from "./Overlay";

const Y = 520;
const LONG = 880; // one deep-hum wave, drawn at the same scale as the figure below
const PERSON = Math.round(LONG * (1.5 / 3.4)); // ~1.5 m tall vs ~3.4 m (100 Hz)

/** The copy is always a little late; for long waves that barely matters. */
export const S6Late: React.FC = () => {
  const { f, at, T } = useScene("s6-late");
  const toLong = ramp(f, at(CUE.deepHum) - 6, at(CUE.deepHum) + 24, Easing.inOut(Easing.cubic));
  const period = lerp(300, LONG, toLong);
  const speed = lerp(80, 150, toLong);
  // freeze the motion while the lateness is pointed out
  const Tm = T < CUE.late ? T : CUE.late + Math.max(0, T - CUE.deepHum);
  const lateO = ramp(f, at(CUE.late) - 8, at(CUE.late) + 6) * (1 - toLong);
  const sumO = ramp(f, at(CUE.hardly) - 8, at(CUE.hardly) + 8);
  const oneWave = ramp(f, at(CUE.waves) - 4, at(CUE.waves) + 12);
  const person = ramp(f, at(CUE.longer) - 4, at(CUE.longer) + 12, Easing.out(Easing.back(1.4)));
  const ok = ramp(f, at(CUE.linesUp) - 6, at(CUE.linesUp) + 8);
  const cx = crestX(period, Tm, 470, speed);
  const titleTxt = toLong > 0.5 ? "A deep hum" : "The copy is always late";
  return (
    <AbsoluteFill>
      <Bg />
      <Title text={titleTxt} top={200} opacity={ramp(f, 0, 12)} color={toLong > 0.5 ? P.noise : P.quiet} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <Legend y={310} o={ramp(f, 0, 12)} sumO={sumO} />
        <Overlay y={Y} period={period} T={Tm} sumO={sumO} speed={speed} dimWaves={0.5 * ok} />
        {/* "a tiny bit late": noise crest vs the copy's matching trough, DELAY px behind */}
        <g opacity={lateO}>
          <line x1={cx} x2={cx} y1={Y - OAMP - 20} y2={Y + OAMP + 50} stroke={P.noise} strokeWidth={3} strokeDasharray="6 8" />
          <line x1={cx - DELAY} x2={cx - DELAY} y1={Y - OAMP - 20} y2={Y + OAMP + 50} stroke={P.copy} strokeWidth={3} strokeDasharray="6 8" />
          <path d={`M ${cx - DELAY} ${Y + OAMP + 70} L ${cx} ${Y + OAMP + 70}`} stroke={P.accent} strokeWidth={6} />
          <SvgLabel x={cx - DELAY / 2} y={Y + OAMP + 130} text="a tiny bit late" color={P.accent} size={44} />
        </g>
        {/* one wave vs your height, same scale */}
        <g opacity={oneWave}>
          <path d={`M ${OX0} ${Y + OAMP + 60} l 0 24 L ${OX0 + LONG} ${Y + OAMP + 84} l 0 -24`} fill="none" stroke={P.noise} strokeWidth={5} />
          <SvgLabel x={OX0 + LONG / 2} y={Y + OAMP + 136} text="one wave" color={P.noise} size={40} />
        </g>
        <g opacity={person} transform={`translate(0 ${(1 - person) * 30})`}>
          <Figure x={180} foot={1260} h={PERSON} />
          <path d={`M 290 1260 l 24 0 L 314 ${1260 - PERSON} l -24 0`} fill="none" stroke={P.quiet} strokeWidth={4} />
          <SvgLabel x={336} y={1260 - PERSON / 2 + 14} text="you" color={P.quiet} size={40} anchor="start" />
          <SvgLabel x={960} y={1250} text="same scale" color={P.dim} size={26} anchor="end" />
        </g>
        <g opacity={ok * sumO}>
          <SvgLabel x={980} y={Y - OAMP - 40} text="still lines up ✓" color={P.quiet} size={40} anchor="end" />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** Simple, neutral standing figure (outline), used only as a height ruler. */
const Figure: React.FC<{ x: number; foot: number; h: number }> = ({ x, foot, h }) => {
  const head = h * 0.13;
  const top = foot - h;
  return (
    <g fill="none" stroke={P.quiet} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={0.9}>
      <circle cx={x} cy={top + head / 2 + 3} r={head / 2} />
      <path d={`M ${x} ${top + head + 8} L ${x} ${foot - h * 0.45}`} />
      <path d={`M ${x - h * 0.13} ${top + h * 0.38} L ${x} ${top + head + 26} L ${x + h * 0.13} ${top + h * 0.38}`} />
      <path d={`M ${x - h * 0.08} ${foot} L ${x} ${foot - h * 0.45} L ${x + h * 0.08} ${foot}`} />
    </g>
  );
};
