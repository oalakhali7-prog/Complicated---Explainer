import { AbsoluteFill, Easing, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_DISPLAY, FONT_TEXT } from "../../config/brand";
import { clamp01, lerp, seeded } from "../../engine/deterministic";
import { P } from "./palette";
import { CUE } from "./timeline";

const SURF = 720, BOTTOM = 1250, LID = 46;
const BOWL = `M 70 ${SURF} C 140 ${BOTTOM + 40}, 940 ${BOTTOM + 40}, 1010 ${SURF} Z`;
const seg = (t: number, a: number, b: number, e = Easing.inOut(Easing.cubic)) => e(clamp01((t - a) / (b - a)));

const rnd = seeded(1987);
const STARS = Array.from({ length: 40 }, () => [rnd() * 1080, rnd() * 600, 0.8 + rnd() * 2, rnd() * 6]);
const SNOW = Array.from({ length: 60 }, () => [rnd() * 1080, rnd() * SURF, 2 + rnd() * 3, 30 + rnd() * 40, rnd() * 6]);
const ARROWS = [210, 350, 490, 630, 770, 900];

const Fish: React.FC<{ x: number; y: number; dir: number; t: number; s?: number; opacity?: number }> = ({ x, y, dir, t, s = 1, opacity = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${dir * s} ${s})`} opacity={opacity}>
    <g transform={`rotate(${Math.sin(t * 7) * 12} -34 0)`}>
      <path d="M -30 0 L -62 -20 L -56 0 L -62 20 Z" fill="#e8734a" />
    </g>
    <ellipse cx={0} cy={0} rx={44} ry={20} fill={P.fish} />
    <path d="M -6 -18 Q 6 -32 18 -16" fill="#e8734a" />
    <circle cx={26} cy={-5} r={4.5} fill="#1a1a1a" />
  </g>
);

type Mode = { lid: number; arrows: number; blocked: number; layers: number; fish: number; whatIf: number; liquidLabel: number; zoom: number; frozenLabel: number };

/** Lake cross-section shared by scenes 5–7 so the picture stays continuous. */
const LakeDiagram: React.FC<{ t: number; m: Mode }> = ({ t, m }) => {
  const lidTh = LID * m.lid;
  // Counter-world: slabs sink one by one and stack from the bottom up.
  const N = 5, slabH = (BOTTOM - SURF) / N + 4;
  const slabs = Array.from({ length: N }, (_, k) => {
    const t0 = 62.0 + k * 0.78;
    const fall = seg(t, t0, t0 + 0.55, Easing.in(Easing.quad));
    const restY = BOTTOM + 20 - (k + 1) * slabH;
    return { y: lerp(SURF - 4, restY, fall), show: t >= t0 - 0.1 && m.layers > 0 };
  });
  return (
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#050d18" /><stop offset="1" stopColor="#173651" /></linearGradient>
        <linearGradient id="water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2f86bf" /><stop offset="1" stopColor="#0d2f4d" /></linearGradient>
        <linearGradient id="ice" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f4fbff" /><stop offset="1" stopColor="#b6e6fa" /></linearGradient>
        <clipPath id="bowl"><path d={BOWL} /></clipPath>
      </defs>
      <rect x={0} y={0} width={1080} height={SURF} fill="url(#sky)" />
      {STARS.map(([x, y, r, ph], i) => <circle key={i} cx={x} cy={y} r={r} fill="#dfefff" opacity={0.35 + 0.3 * Math.sin(t * 1.5 + ph)} />)}
      <g transform={`translate(540 1000) scale(${m.zoom}) translate(-540 -1000)`}>
        {/* ground */}
        <rect x={-400} y={SURF} width={1880} height={900} fill="#151b24" />
        <rect x={-400} y={SURF - 10} width={1880} height={14} fill="#e9f3fa" />
        <path d={BOWL} fill="url(#water)" stroke="#0a1620" strokeWidth={10} />
        <g clipPath="url(#bowl)">
          {/* light shafts in the water */}
          {[300, 560, 800].map((x, i) => <path key={i} d={`M ${x - 40} ${SURF} L ${x + 40} ${SURF} L ${x + 120} ${BOTTOM} L ${x - 10} ${BOTTOM} Z`} fill="#bfe9ff" opacity={0.05 * (1 - m.lid * 0.5)} />)}
          {/* fish */}
          <Fish x={540 + 250 * Math.sin(t * 0.45)} y={1010 + 12 * Math.sin(t * 1.1)} dir={Math.cos(t * 0.45) >= 0 ? 1 : -1} t={t} opacity={m.fish} />
          <Fish x={520 - 200 * Math.sin(t * 0.38 + 1)} y={1120 + 10 * Math.sin(t * 0.9 + 2)} dir={-Math.cos(t * 0.38 + 1) >= 0 ? 1 : -1} t={t + 1} s={0.75} opacity={m.fish} />
          {/* lid */}
          {lidTh > 0.5 && <rect x={0} y={SURF - 2} width={1080} height={lidTh} fill="url(#ice)" />}
          {lidTh > 0.5 && <rect x={0} y={SURF - 2 + lidTh - 3} width={1080} height={3} fill="#7fd0f2" opacity={0.8} />}
          {/* counter-world slabs */}
          {slabs.map((s, k) => s.show && (
            <g key={k}>
              <rect x={0} y={s.y} width={1080} height={slabH} fill="url(#ice)" />
              <rect x={0} y={s.y + slabH - 3} width={1080} height={3} fill="#7fc4e2" />
            </g>
          ))}
        </g>
      </g>
      {/* snowfall */}
      {SNOW.map(([x, y0, r, sp, ph], i) => {
        const y = (y0 + t * sp) % SURF;
        return <circle key={i} cx={x + 14 * Math.sin(t * 0.8 + ph)} cy={y} r={r} fill="#ffffff" opacity={0.55} />;
      })}
      {/* freezing air arrows */}
      {m.arrows > 0 && ARROWS.map((x, i) => {
        const stopY = SURF - 14 - (m.blocked > 0 ? 6 : 0);
        const len = 210;
        const phase = ((t * 0.9 + i * 0.37) % 1);
        const y1 = 340 + phase * 60;
        const y2 = Math.min(stopY, y1 + len);
        return (
          <g key={i} opacity={m.arrows * (0.55 + 0.45 * Math.sin(Math.PI * phase))}>
            <line x1={x} y1={y1} x2={x} y2={y2} stroke="#bfe9ff" strokeWidth={8} strokeLinecap="round" />
            <path d={`M ${x - 18} ${y2 - 20} L ${x} ${y2 + 4} L ${x + 18} ${y2 - 20}`} stroke="#bfe9ff" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );
      })}
      {/* "blocked" glints on the lid */}
      {m.blocked > 0 && ARROWS.map((x, i) => (
        <circle key={`b${i}`} cx={x} cy={SURF - 6} r={14 + 6 * Math.sin(t * 5 + i)} fill="#ffffff" opacity={0.25 * m.blocked} />
      ))}
    </svg>
  );
};

const Labels: React.FC<{ items: { text: string; top: number; left?: number; color?: string; size?: number; o: number; font?: string; flat?: boolean }[] }> = ({ items }) => (
  <>
    {items.map((l, i) => (
      <div key={i} style={{ position: "absolute", top: l.top, left: l.left ?? 0, width: l.left === undefined ? "100%" : undefined, textAlign: l.left === undefined ? "center" : "left", opacity: l.o, fontFamily: l.font ?? FONT_TEXT, fontWeight: 700, fontSize: l.size ?? 38, color: l.color ?? P.text, textShadow: l.flat ? "none" : "0 2px 14px rgba(0,0,0,0.8)", letterSpacing: l.font ? 0 : 1 }}>{l.text}</div>
    ))}
  </>
);

const useT = (startFrame: number) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return f / fps + startFrame / fps;
};

/** Scene 5 (51.95–61.2 s): ice forms on top like a lid and keeps the freezing air off. */
export const S5Lid: React.FC = () => {
  const t = useT(1559);
  const lid = seg(t, CUE.winter + 0.4, CUE.lid);
  const m: Mode = { lid, arrows: seg(t, 52.2, 53.2), blocked: seg(t, CUE.keeps, CUE.keeps + 0.5), layers: 0, fish: 1, whatIf: 0, liquidLabel: seg(t, CUE.underneath - 0.8, CUE.underneath), zoom: 1, frozenLabel: 0 };
  return (
    <AbsoluteFill>
      <LakeDiagram t={t} m={m} />
      <Labels items={[
        { text: "A lake in winter", top: 200, o: 1, size: 72, font: FONT_DISPLAY },
        { text: "freezing air", top: 300, o: m.arrows, color: "#bfe9ff", size: 36 },
        { text: "ICE", top: SURF + 1, left: 820, o: seg(t, CUE.lid - 0.6, CUE.lid), color: "#0d3550", size: 34, flat: true },
        { text: "liquid water", top: 880, o: m.liquidLabel, color: "#d8f2ff", size: 40 },
      ]} />
    </AbsoluteFill>
  );
};

/** Scene 6 (61.2–65.9 s): counter-world, ice sinks and the lake fills from the bottom. */
export const S6WhatIf: React.FC = () => {
  const t = useT(1836);
  const m: Mode = { lid: 1 - seg(t, 61.75, 62.05), arrows: 1, blocked: 0, layers: 1, fish: 1 - seg(t, 62.4, 63.4), whatIf: 1, liquidLabel: 0, zoom: 1, frozenLabel: seg(t, 65.2, 65.6) };
  return (
    <AbsoluteFill>
      <LakeDiagram t={t} m={m} />
      <AbsoluteFill style={{ boxShadow: "inset 0 0 0 14px rgba(255,107,107,0.55)", background: "rgba(120,20,30,0.10)" }} />
      <Labels items={[
        { text: "What if ice sank?", top: 200, o: 1, size: 72, color: P.warn, font: FONT_DISPLAY },
        { text: "frozen solid", top: 960, o: m.frozenLabel, color: "#0d3550", size: 56, font: FONT_DISPLAY, flat: true },
      ]} />
    </AbsoluteFill>
  );
};

/** Scene 7 (65.9–73.0 s): back to the real lake, fish waiting out winter under the ice. */
export const S7Fish: React.FC = () => {
  const t = useT(1977);
  const m: Mode = { lid: 1, arrows: 1 - seg(t, 66.0, 67.0), blocked: 0, layers: 0, fish: 1, whatIf: 0, liquidLabel: 0, zoom: lerp(1, 1.35, seg(t, 66.2, 72.6)), frozenLabel: 0 };
  const end = seg(t, 70.4, 71.2);
  return (
    <AbsoluteFill>
      <LakeDiagram t={t} m={m} />
      <Labels items={[
        { text: "The real world", top: 200, o: 1 - end, size: 72, font: FONT_DISPLAY },
        { text: "Ice floats.", top: 200, o: end, size: 84, font: FONT_DISPLAY, color: P.frost },
        { text: "The lake lives.", top: 300, o: seg(t, 70.9, 71.6), size: 84, font: FONT_DISPLAY, color: P.ice },
      ]} />
    </AbsoluteFill>
  );
};
