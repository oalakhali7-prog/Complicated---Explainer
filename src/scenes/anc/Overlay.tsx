import { P } from "./palette";
import { WaveLine, wavePath, Baseline } from "./waves";

export const OX0 = 90, OX1 = 990, DELAY = 22, OAMP = 100;

/**
 * Noise, flipped copy (trailing DELAY px behind: it's late), and their sum,
 * all on one baseline. Waves travel to the right.
 */
export const Overlay: React.FC<{ y: number; period: number; T: number; copyO?: number; sumO?: number; dimWaves?: number; delay?: number; speed?: number; amp?: number }> = ({ y, period, T, copyO = 1, sumO = 1, dimWaves = 0, delay = DELAY, speed = 110, amp = OAMP }) => {
  const k = (2 * Math.PI) / period;
  const n = (x: number) => amp * Math.sin(k * (x - speed * T));
  const c = (x: number) => -amp * Math.sin(k * (x + delay - speed * T)); // shifted left = behind
  return (
    <g>
      <Baseline x0={OX0} x1={OX1} y={y} />
      <WaveLine d={wavePath(OX0, OX1, y, n, 3)} color={P.noise} width={8} opacity={0.9 * (1 - 0.65 * dimWaves)} />
      <WaveLine d={wavePath(OX0, OX1, y, c, 3)} color={P.copy} width={8} opacity={0.9 * copyO * (1 - 0.65 * dimWaves)} />
      <WaveLine d={wavePath(OX0, OX1, y, (x) => n(x) + c(x), 3)} color={P.quiet} width={9} opacity={sumO} />
    </g>
  );
};

/** x of a noise crest nearest to `target` (for pinning callouts). */
export const crestX = (period: number, T: number, target: number, speed = 110) => {
  const base = speed * T + period / 4;
  const n = Math.round((target - base) / period);
  return base + n * period;
};

export const Legend: React.FC<{ y: number; o?: number; sumO?: number }> = ({ y, o = 1, sumO = 1 }) => {
  const items: [string, string, number][] = [["noise", P.noise, 1], ["copy", P.copy, 1], ["what you hear", P.quiet, sumO]];
  let x = 150;
  return (
    <g opacity={o}>
      {items.map(([t, c, io]) => {
        const g = (
          <g key={t} opacity={io}>
            <line x1={x} x2={x + 44} y1={y} y2={y} stroke={c} strokeWidth={8} strokeLinecap="round" />
            <text x={x + 58} y={y + 11} fill={c} fontFamily="'Inter', sans-serif" fontWeight={700} fontSize={30}>{t}</text>
          </g>
        );
        x += 58 + t.length * 17 + 50;
        return g;
      })}
    </g>
  );
};
