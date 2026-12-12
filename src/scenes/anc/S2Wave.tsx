import { AbsoluteFill, Easing } from "remotion";
import { ramp } from "../../engine/deterministic";
import { AirDots } from "./AirDots";
import { Bg, Title } from "./Bg";
import { P } from "./palette";
import { CUE } from "./timeline";
import { useScene } from "./useScene";
import { Baseline, SvgLabel, WaveLine, wavePath } from "./waves";

const PERIOD = 360, AMP_U = 26, SPEED = 0.45; // waves per second on screen (slowed way down)
const LY = 470, LA = 120; // pressure line row

export const S2Wave: React.FC = () => {
  const { f, at, T } = useScene("s2-wave");
  const phase = 2 * Math.PI * SPEED * T;
  const k = (2 * Math.PI) / PERIOD;
  const dotsIn = ramp(f, 0, 14);
  // x where the air is most squeezed: −cos(kx − phase) = 1 → kx − phase = π
  const xs = (n: number) => (Math.PI + phase + 2 * Math.PI * n) / k;
  const pickX = (target: number) => {
    let best = 0, d = 1e9;
    for (let n = -6; n < 12; n++) { const x = xs(n); if (Math.abs(x - target) < d) { d = Math.abs(x - target); best = x; } }
    return best;
  };
  const sq = ramp(f, at(CUE.squeezed) - 3, at(CUE.squeezed) + 8);
  const st = ramp(f, at(CUE.stretched) - 3, at(CUE.stretched) + 8);
  const xSq = pickX(420);
  const xSt = xSq + PERIOD / 2;
  const tagsOut = 1 - ramp(f, at(CUE.overOver) + 30, at(CUE.overOver) + 42);
  const draw = ramp(f, at(CUE.overOver) - 6, at(CUE.wave) - 6, Easing.inOut(Easing.sin));
  const named = ramp(f, at(CUE.wave) - 4, at(CUE.wave) + 10, Easing.out(Easing.back(1.8)));
  const pressure = (x: number) => -LA * Math.cos(k * x - phase);
  const d = wavePath(90, 990, LY, pressure, 3);
  return (
    <AbsoluteFill>
      <Bg />
      <Title text="Sound is moving air" top={190} opacity={ramp(f, 4, 18) * (1 - named)} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {/* pressure picture, drawn left → right */}
        <clipPath id="draw"><rect x={0} y={0} width={90 + 900 * draw} height={1920} /></clipPath>
        <Baseline x0={90} x1={990} y={LY} opacity={draw > 0 ? 1 : 0} />
        <g clipPath="url(#draw)"><WaveLine d={d} color={P.noise} width={9} /></g>
        <SvgLabel x={110} y={LY - LA - 26} text="squeezed" color={P.dim} size={28} anchor="start" opacity={draw} />
        <SvgLabel x={110} y={LY + LA + 50} text="stretched" color={P.dim} size={28} anchor="start" opacity={draw} />
        {/* link: the line is a picture of the dots below */}
        {draw > 0 && Array.from({ length: 6 }, (_, i) => {
          const x = xSq + (i - 2) * PERIOD;
          if (x < 90 || x > 90 + 900 * draw) return null;
          return <line key={i} x1={x} x2={x} y1={LY - LA + 18} y2={690} stroke={P.noise} strokeWidth={2} strokeDasharray="4 10" opacity={0.35 * draw} />;
        })}
        <AirDots y0={720} y1={1110} period={PERIOD} phase={phase} amp={AMP_U} T={T} opacity={dotsIn} />
        {/* tags that ride with the moving bands */}
        <g opacity={sq * tagsOut}>
          <rect x={xSq - 46} y={705} width={92} height={420} rx={46} fill="none" stroke={P.noise} strokeWidth={5} />
          <SvgLabel x={xSq} y={1180} text="squeezed" color={P.noise} size={42} />
        </g>
        <g opacity={st * tagsOut}>
          <rect x={xSt - 70} y={705} width={140} height={420} rx={60} fill="none" stroke={P.dim} strokeWidth={4} strokeDasharray="10 10" />
          <SvgLabel x={xSt} y={1180} text="stretched" color={P.quiet} size={42} />
        </g>
        <g opacity={named} transform={`translate(540 ${LY - LA - 70}) scale(${0.8 + 0.2 * named})`}>
          <rect x={-170} y={-50} width={340} height={70} rx={35} fill={P.panel} stroke={P.noise} strokeWidth={3} />
          <SvgLabel x={0} y={0} text="sound wave" color={P.quiet} size={42} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
