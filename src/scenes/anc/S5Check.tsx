import { AbsoluteFill, Easing } from "remotion";
import { ramp } from "../../engine/deterministic";
import { Bg } from "./Bg";
import { Cutaway, Panel, PART } from "./Cutaway";
import { P } from "./palette";
import { CUE } from "./timeline";
import { useScene } from "./useScene";
import { Baseline, WaveLine, wavePath } from "./waves";
import { PX, PW } from "./S3Copy";

/** The inside mic hears what's left and the chip keeps correcting the copy. */
export const S5Check: React.FC = () => {
  const { f, at, T } = useScene("s5-check");
  const inner = ramp(f, at(CUE.second) + 4, at(CUE.inside));
  const panel = ramp(f, at(CUE.checks) - 6, at(CUE.checks) + 8);
  const fix = ramp(f, at(CUE.fixing) - 10, at(CUE.fixing) + 30, Easing.inOut(Easing.quad));
  const leftAmp = 38 * (1 - 0.85 * fix) * (1 + 0.15 * Math.sin(T * 3));
  const loop = ramp(f, at(CUE.left), at(CUE.left) + 12);
  const Y = 650, H = 230;
  return (
    <AbsoluteFill>
      <Bg />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <Cutaway T={T} mic={1} chip={1} speaker={1} inner={inner} labels={{ inner, speaker: 1 }} />
        <path d={`M ${PART.inner.x + 22} ${PART.inner.y - 8} C 560 900, 560 ${Y + 160}, ${PX} ${Y + 150}`} fill="none" stroke={P.accent} strokeWidth={4} strokeDasharray="8 10" opacity={panel * 0.8} />
        <Panel x={PX} y={Y} w={PW} h={H} title="what's left" color={P.accent} o={panel}>
          <Baseline x0={PX + 26} x1={PX + PW - 26} y={Y + 140} />
          <WaveLine d={wavePath(PX + 26, PX + PW - 26, Y + 140, (x) => leftAmp * Math.sin((2 * Math.PI * (x - PX)) / 110 - T * 5), 3)} color={P.accent} width={6} />
        </Panel>
        {/* feedback loop arrow: inside mic → chip */}
        <g opacity={loop}>
          <path d={`M ${PX + 40} ${Y - 20} C ${PX - 20} ${Y - 120}, 470 ${PART.chip.y - 120}, ${PART.chip.x + 60} ${PART.chip.y - 46}`} fill="none" stroke={P.accent} strokeWidth={6} strokeLinecap="round" strokeDasharray="1 0" />
          <path d={`M ${PART.chip.x + 58} ${PART.chip.y - 76} L ${PART.chip.x + 56} ${PART.chip.y - 44} L ${PART.chip.x + 88} ${PART.chip.y - 50}`} fill="none" stroke={P.accent} strokeWidth={6} strokeLinecap="round" />
          <text x={PX + 20} y={Y - 50} fill={P.accent} fontFamily="'Space Grotesk', sans-serif" fontWeight={700} fontSize={34}>fix the copy</text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
