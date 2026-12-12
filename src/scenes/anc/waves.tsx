import { P } from "./palette";

/** SVG path of y = cy - amp * f(x) sampled across [x0, x1]. */
export const wavePath = (x0: number, x1: number, cy: number, fn: (x: number) => number, step = 4) => {
  let d = "";
  for (let x = x0; x <= x1 + 0.01; x += step) d += `${d ? "L" : "M"}${x.toFixed(1)} ${(cy - fn(x)).toFixed(1)} `;
  return d;
};

/** Pressure wave: sin with period (px), phase (rad), amplitude (px). Positive = squeezed (push). */
export const sine = (period: number, phase: number, amp: number) => (x: number) => amp * Math.sin((2 * Math.PI * x) / period - phase);

export const WaveLine: React.FC<{ d: string; color: string; width?: number; opacity?: number; glow?: boolean; dash?: number; dashOffset?: number }> = ({ d, color, width = 9, opacity = 1, glow = true, dash, dashOffset }) => (
  <g opacity={opacity}>
    {glow && <path d={d} fill="none" stroke={color} strokeWidth={width * 2.6} strokeOpacity={0.16} strokeLinecap="round" strokeLinejoin="round" />}
    <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash} strokeDashoffset={dashOffset} />
  </g>
);

/** Thin baseline (zero pressure) */
export const Baseline: React.FC<{ x0: number; x1: number; y: number; opacity?: number }> = ({ x0, x1, y, opacity = 1 }) => (
  <line x1={x0} x2={x1} y1={y} y2={y} stroke={P.line} strokeWidth={3} strokeDasharray="10 12" opacity={opacity} />
);

/** Small rounded label inside an SVG */
export const SvgLabel: React.FC<{ x: number; y: number; text: string; color: string; opacity?: number; size?: number; anchor?: "start" | "middle" | "end" }> = ({ x, y, text, color, opacity = 1, size = 38, anchor = "middle" }) => (
  <text x={x} y={y} fill={color} opacity={opacity} fontFamily="'Space Grotesk', sans-serif" fontWeight={700} fontSize={size} textAnchor={anchor} letterSpacing={1}>{text}</text>
);
