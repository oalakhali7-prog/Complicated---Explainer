import { AbsoluteFill, Easing } from "remotion";
import { lerp, ramp } from "../../engine/deterministic";
import { Bg } from "./Bg";
import { Cutaway, Panel, PART } from "./Cutaway";
import { P } from "./palette";
import { CUE } from "./timeline";
import { useScene } from "./useScene";
import { Baseline, WaveLine, wavePath } from "./waves";

export const PX = 590, PW = 440;
export const ROW1 = 560, ROW2 = 810, PH = 210;

export const Plane: React.FC<{ x: number; y: number; o: number }> = ({ x, y, o }) => (
  <g transform={`translate(${x} ${y})`} opacity={o}>
    <path d="M -95 0 Q -95 -16 -70 -16 L 70 -16 Q 100 -14 110 0 Q 100 14 70 16 L -70 16 Q -95 16 -95 0 Z" fill="#cfd6e4" />
    <path d="M -10 -4 L 30 -4 L -20 58 L -46 58 Z" fill="#aab3c5" />
    <path d="M -10 -4 L 30 -4 L -6 -44 L -26 -44 Z" fill="#8f99ad" />
    <path d="M -95 -2 L -72 -2 L -88 -42 L -100 -42 Z" fill="#aab3c5" />
    {[-50, -30, -10, 10, 30, 50].map((wx) => <circle key={wx} cx={wx} cy={-4} r={4} fill="#5a6480" />)}
  </g>
);

/** Panel waves: same noise, scrolling slowly; flip ∈ [1, −1]. */
export const panelWave = (T: number, row: number, flip: number) =>
  wavePath(PX + 26, PX + PW - 26, row + 128, (x) => flip * 52 * Math.sin((2 * Math.PI * (x - PX)) / 150 - 2 * Math.PI * 0.6 * T), 3);

export const S3Copy: React.FC = () => {
  const { f, at, T } = useScene("s3-copy");
  const inA = ramp(f, 0, 16);
  const rings = ramp(f, at(CUE.hum) - 10, at(CUE.hum) + 10);
  const mic = ramp(f, at(CUE.mic) - 3, at(CUE.mic) + 6);
  const noisePanel = ramp(f, at(CUE.mic) + 10, at(CUE.mic) + 26);
  const chip = ramp(f, at(CUE.chip) - 3, at(CUE.chip) + 6);
  const copyPanel = ramp(f, at(CUE.copy) - 4, at(CUE.copy) + 12);
  const flip = lerp(1, -1, ramp(f, at(CUE.flips), at(CUE.flips) + 22, Easing.inOut(Easing.cubic)));
  const flipped = ramp(f, at(CUE.upside) - 2, at(CUE.upside) + 10);
  return (
    <AbsoluteFill>
      <Bg tintOpacity={0.35 * rings} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {/* the hum spreading from the plane toward the cup */}
        {Array.from({ length: 5 }, (_, i) => {
          const ph = ((T * 0.7 + i / 5) % 1 + 1) % 1;
          return <circle key={i} cx={330} cy={300} r={lerp(60, 300, ph)} fill="none" stroke={P.noise} strokeWidth={8 - 4 * ph} opacity={rings * Math.sin(Math.PI * ph) * 0.7} />;
        })}
        <Plane x={330} y={290} o={inA} />
        <text x={480} y={250} fill={P.noise} opacity={rings} fontFamily="'Space Grotesk', sans-serif" fontWeight={700} fontSize={40}>deep hum</text>
        <g opacity={inA}>
          <Cutaway T={T} mic={mic} chip={chip} speaker={0} inner={0} labels={{ mic, chip }} />
        </g>
        {/* mic → noise panel, chip → copy panel */}
        <path d={`M ${PART.mic.x + 24} ${PART.mic.y} C 430 590, 520 650, ${PX} 660`} fill="none" stroke={P.noise} strokeWidth={4} strokeDasharray="8 10" opacity={noisePanel * 0.8} />
        <path d={`M ${PART.chip.x + 42} ${PART.chip.y} C 470 760, 520 900, ${PX} 915`} fill="none" stroke={P.copy} strokeWidth={4} strokeDasharray="8 10" opacity={copyPanel * 0.8} />
        <Panel x={PX} y={ROW1} w={PW} h={PH} title="what the mic hears" color={P.noise} o={noisePanel}>
          <Baseline x0={PX + 26} x1={PX + PW - 26} y={ROW1 + 128} />
          <WaveLine d={panelWave(T, ROW1, 1)} color={P.noise} width={7} />
        </Panel>
        <Panel x={PX} y={ROW2} w={PW} h={PH} title={flipped > 0.5 ? "flipped copy" : "copy"} color={P.copy} o={copyPanel}>
          <Baseline x0={PX + 26} x1={PX + PW - 26} y={ROW2 + 128} />
          <WaveLine d={panelWave(T, ROW2, flip)} color={P.copy} width={7} />
        </Panel>
        {/* flip arrow */}
        <g opacity={ramp(f, at(CUE.flips) - 2, at(CUE.flips) + 6) * (1 - flipped * 0.4)} transform={`translate(${PX - 14} ${ROW2 + 128})`}>
          <path d="M 0 -60 A 60 60 0 0 0 0 60" fill="none" stroke={P.accent} strokeWidth={5} />
          <path d="M -18 44 L 2 60 L -16 78" fill="none" stroke={P.accent} strokeWidth={5} strokeLinecap="round" />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
