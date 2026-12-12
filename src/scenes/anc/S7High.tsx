import { AbsoluteFill, Easing } from "remotion";
import { lerp, ramp } from "../../engine/deterministic";
import { Bg, Title } from "./Bg";
import { P } from "./palette";
import { CUE } from "./timeline";
import { useScene } from "./useScene";
import { SvgLabel, WaveLine, wavePath } from "./waves";
import { Legend, OAMP, Overlay } from "./Overlay";

const SHORT = 132; // same DELAY is now ~1/6 of a wave: the copy misses by 60°
const Y = 520;

export const S7High: React.FC = () => {
  const { f, at, T } = useScene("s7-high");
  const toShort = ramp(f, at(CUE.quick) - 4, at(CUE.high) + 14, Easing.inOut(Easing.cubic));
  const period = lerp(880, SHORT, toShort);
  const speed = lerp(150, 70, toShort);
  const ruin = ramp(f, at(CUE.ruins) - 6, at(CUE.ruins) + 8);
  const cush = ramp(f, at(CUE.cushions) - 22, at(CUE.cushions) + 4, Easing.inOut(Easing.cubic));
  const up = cush;
  const y = lerp(Y, 470, up);
  // cushion demo: a short wave goes in on the left, comes out much smaller
  const k = (2 * Math.PI) / SHORT;
  const CY = 1000, CX0 = 470, CX1 = 610;
  const inW = (x: number) => 80 * Math.sin(k * (x - 90 * T));
  const outW = (x: number) => 14 * Math.sin(k * (x - 90 * T));
  return (
    <AbsoluteFill>
      <Bg tintOpacity={0.3 * ruin * (1 - cush)} />
      <Title text="Quick, high sounds" top={200} opacity={ramp(f, at(CUE.quick) - 4, at(CUE.quick) + 10)} color={P.noise} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <Legend y={310} />
        <g transform={`translate(0 ${y - Y})`}>
          <Overlay y={Y} period={period} T={T} speed={speed} amp={OAMP} dimWaves={ruin} />
          <g opacity={ruin}>
            <SvgLabel x={540} y={Y + OAMP + 120} text="leftover noise ✗" color={P.noise} size={42} />
          </g>
        </g>
        <g opacity={cush} transform={`translate(0 ${(1 - cush) * 40})`}>
          <WaveLine d={wavePath(90, CX0 - 6, CY, inW, 2)} color={P.noise} width={7} />
          <WaveLine d={wavePath(CX1 + 6, 990, CY, outW, 2)} color={P.noise} width={7} />
          <defs>
            <pattern id="foam2" width="22" height="22" patternUnits="userSpaceOnUse"><rect width="22" height="22" fill="#2e3342" /><circle cx="6" cy="7" r="3.4" fill="#232733" /><circle cx="16" cy="16" r="3.8" fill="#232733" /></pattern>
          </defs>
          <rect x={CX0} y={CY - 150} width={CX1 - CX0} height={300} rx={60} fill="url(#foam2)" stroke="#4a5164" strokeWidth={4} />
          <SvgLabel x={(CX0 + CX1) / 2} y={CY - 180} text="ear cushion" color={P.quiet} size={40} />
          <SvgLabel x={250} y={CY + 140} text="outside" color={P.dim} size={30} />
          <SvgLabel x={820} y={CY + 140} text="at your ear" color={P.dim} size={30} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
