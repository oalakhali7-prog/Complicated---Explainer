import { useMemo } from "react";
import { seeded, wobble } from "../../engine/deterministic";
import { P } from "./palette";

/**
 * A field of air "particles" moving back and forth along x (a sound wave is
 * a longitudinal wave). u(x) = amp·sin(kx − phase). Dense where squeezed.
 */
export const AirDots: React.FC<{ y0: number; y1: number; x0?: number; x1?: number; period: number; phase: number; amp: number; T: number; spacing?: number; tint?: number; opacity?: number }> = ({ y0, y1, x0 = 40, x1 = 1040, period, phase, amp, T, spacing = 24, tint = 1, opacity = 1 }) => {
  const pts = useMemo(() => {
    const r = seeded(343);
    const out: { x: number; y: number; s: number }[] = [];
    for (let y = y0; y <= y1; y += spacing) for (let x = x0 - 60; x <= x1 + 60; x += spacing) out.push({ x: x + (r() - 0.5) * 8, y: y + (r() - 0.5) * 10, s: r() * 100 });
    return out;
  }, [y0, y1, x0, x1, spacing]);
  const k = (2 * Math.PI) / period;
  return (
    <g opacity={opacity}>
      {pts.map((p, i) => {
        const th = k * p.x - phase;
        const x = p.x + amp * Math.sin(th) + wobble(T * 1.3, p.s) * 1.6;
        const y = p.y + wobble(T * 1.1, p.s + 7) * 1.6;
        if (x < x0 - 4 || x > x1 + 4) return null;
        // compression = −du/dx ∝ −cos(th)
        const c = Math.max(0, -Math.cos(th)) * Math.min(1, (amp * k) / 0.5) * tint;
        return <circle key={i} cx={x} cy={y} r={5 + 1.5 * c} fill={c > 0.05 ? mix(P.dim, P.noise, c) : P.dim} opacity={0.55 + 0.45 * c} />;
      })}
    </g>
  );
};

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mix = (a: string, b: string, t: number) => {
  const A = hex(a), B = hex(b);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(",")})`;
};
