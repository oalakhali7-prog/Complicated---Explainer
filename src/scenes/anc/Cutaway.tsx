import { lerp } from "../../engine/deterministic";
import { P } from "./palette";

/**
 * Schematic cross-section of one ear cup, outside at the top, ear at the bottom.
 * Not a real circuit layout: just where the parts sit.
 */
export const CUP = { cx: 330, top: 560, bottom: 980, w: 420 };
export const PART = {
  mic: { x: 250, y: 585 },
  chip: { x: 330, y: 735 },
  speaker: { x: 330, y: 880 },
  inner: { x: 445, y: 912 },
  ear: { x: 330, y: 1090 },
};

const Glow: React.FC<{ x: number; y: number; on: number; color: string; r?: number }> = ({ x, y, on, color, r = 46 }) => (
  <circle cx={x} cy={y} r={r} fill={color} opacity={0.28 * on} filter="url(#blur)" />
);

export const Cutaway: React.FC<{ mic: number; chip: number; speaker: number; inner: number; T: number; labels?: { mic?: number; chip?: number; speaker?: number; inner?: number } }> = ({ mic, chip, speaker, inner, T, labels = {} }) => {
  const { cx, top, bottom, w } = CUP;
  const l = cx - w / 2, r = cx + w / 2;
  const shell = `M ${l} ${bottom - 40} L ${l} ${top + 70} Q ${l} ${top} ${l + 70} ${top} L ${r - 70} ${top} Q ${r} ${top} ${r} ${top + 70} L ${r} ${bottom - 40}`;
  const pulse = 0.5 + 0.5 * Math.sin(T * 6);
  return (
    <g>
      <defs>
        <filter id="blur" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="14" /></filter>
        <linearGradient id="shellG" x1="0" x2="1"><stop offset="0" stopColor="#3a4156" /><stop offset="0.5" stopColor="#262c3d" /><stop offset="1" stopColor="#1b2030" /></linearGradient>
        <pattern id="foam" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#2b2f3b" /><circle cx="4" cy="5" r="2.2" fill="#22252f" /><circle cx="12" cy="12" r="2.6" fill="#22252f" /></pattern>
      </defs>
      {/* inside of the cup */}
      <path d={`${shell} Z`} fill="#0e1322" opacity={0.85} />
      <path d={shell} fill="none" stroke="url(#shellG)" strokeWidth={30} strokeLinecap="round" />
      <path d={shell} fill="none" stroke="#5a6480" strokeWidth={2} opacity={0.6} />
      {/* cushions */}
      <rect x={l - 26} y={bottom - 60} width={120} height={84} rx={38} fill="url(#foam)" stroke="#3a3f4e" strokeWidth={3} />
      <rect x={r - 94} y={bottom - 60} width={120} height={84} rx={38} fill="url(#foam)" stroke="#3a3f4e" strokeWidth={3} />
      {/* outer mic */}
      <Glow x={PART.mic.x} y={PART.mic.y} on={mic} color={P.noise} />
      <rect x={PART.mic.x - 22} y={PART.mic.y - 14} width={44} height={30} rx={10} fill={mic > 0.5 ? P.noise : "#59637d"} stroke="#0b0e18" strokeWidth={3} />
      <line x1={PART.mic.x} x2={PART.mic.x} y1={PART.mic.y - 14} y2={top - 14} stroke="#0b0e18" strokeWidth={6} />
      {/* wires */}
      <path d={`M ${PART.mic.x} ${PART.mic.y + 16} C ${PART.mic.x} ${PART.chip.y - 50}, ${PART.chip.x - 60} ${PART.chip.y}, ${PART.chip.x - 40} ${PART.chip.y}`} fill="none" stroke={mic > 0.5 ? P.noise : "#3b445e"} strokeWidth={4} strokeDasharray="10 8" strokeDashoffset={-T * 60} />
      <path d={`M ${PART.chip.x} ${PART.chip.y + 40} L ${PART.speaker.x} ${PART.speaker.y - 40}`} fill="none" stroke={speaker > 0.5 ? P.copy : "#3b445e"} strokeWidth={4} strokeDasharray="10 8" strokeDashoffset={-T * 60} />
      <path d={`M ${PART.inner.x} ${PART.inner.y - 16} C ${PART.inner.x + 30} ${PART.chip.y + 20}, ${PART.chip.x + 80} ${PART.chip.y}, ${PART.chip.x + 40} ${PART.chip.y}`} fill="none" stroke={inner > 0.5 ? P.accent : "#3b445e"} strokeWidth={4} strokeDasharray="10 8" strokeDashoffset={-T * 60} />
      {/* chip */}
      <Glow x={PART.chip.x} y={PART.chip.y} on={chip} color={P.copy} r={60} />
      {Array.from({ length: 4 }, (_, i) => (
        <g key={i}>
          <rect x={PART.chip.x - 30 + i * 18} y={PART.chip.y - 50} width={6} height={14} fill="#8b93a8" />
          <rect x={PART.chip.x - 30 + i * 18} y={PART.chip.y + 36} width={6} height={14} fill="#8b93a8" />
        </g>
      ))}
      <rect x={PART.chip.x - 40} y={PART.chip.y - 38} width={80} height={76} rx={8} fill="#1d2232" stroke={chip > 0.5 ? P.copy : "#5a6480"} strokeWidth={4} />
      <rect x={PART.chip.x - 22} y={PART.chip.y - 20} width={44} height={40} rx={4} fill={chip > 0.5 ? P.copy : "#2c3347"} opacity={chip > 0.5 ? lerp(0.5, 0.9, pulse) : 1} />
      {/* speaker: cone facing the ear */}
      <Glow x={PART.speaker.x} y={PART.speaker.y + 10} on={speaker} color={P.copy} r={70} />
      <path d={`M ${PART.speaker.x - 30} ${PART.speaker.y - 30} L ${PART.speaker.x + 30} ${PART.speaker.y - 30} L ${PART.speaker.x + 30} ${PART.speaker.y - 10} L ${PART.speaker.x + 95} ${PART.speaker.y + 40} L ${PART.speaker.x - 95} ${PART.speaker.y + 40} L ${PART.speaker.x - 30} ${PART.speaker.y - 10} Z`} fill="#2a3043" stroke={speaker > 0.5 ? P.copy : "#5a6480"} strokeWidth={4} />
      <line x1={PART.speaker.x - 95} x2={PART.speaker.x + 95} y1={PART.speaker.y + 40 + 2 * Math.sin(T * 30) * speaker} y2={PART.speaker.y + 40 + 2 * Math.sin(T * 30) * speaker} stroke={speaker > 0.5 ? P.copy : "#7a84a0"} strokeWidth={6} strokeLinecap="round" />
      {/* inner mic */}
      <Glow x={PART.inner.x} y={PART.inner.y} on={inner} color={P.accent} />
      <rect x={PART.inner.x - 18} y={PART.inner.y - 13} width={36} height={26} rx={9} fill={inner > 0.5 ? P.accent : "#59637d"} stroke="#0b0e18" strokeWidth={3} />
      {/* ear */}
      <path d={`M ${cx - 120} ${PART.ear.y + 40} Q ${cx - 120} ${PART.ear.y - 50} ${cx} ${PART.ear.y - 50} Q ${cx + 120} ${PART.ear.y - 50} ${cx + 120} ${PART.ear.y + 40}`} fill="none" stroke="#c9a68c" strokeWidth={12} strokeLinecap="round" opacity={0.75} />
      <text x={cx} y={PART.ear.y + 30} fill={P.dim} fontFamily="'Inter', sans-serif" fontWeight={700} fontSize={30} textAnchor="middle">your ear</text>
      {/* labels */}
      <PartLabel x={PART.mic.x - 30} y={PART.mic.y - 60} text="outside mic" color={P.noise} o={labels.mic ?? 0} anchor="start" />
      <PartLabel x={PART.chip.x + 60} y={PART.chip.y - 50} text="chip" color={P.copy} o={labels.chip ?? 0} anchor="start" />
      <PartLabel x={PART.speaker.x - 110} y={PART.speaker.y - 40} text="speaker" color={P.copy} o={labels.speaker ?? 0} anchor="end" />
      <PartLabel x={PART.inner.x + 30} y={PART.inner.y + 60} text="inside mic" color={P.accent} o={labels.inner ?? 0} anchor="start" />
    </g>
  );
};

const PartLabel: React.FC<{ x: number; y: number; text: string; color: string; o: number; anchor: "start" | "end" }> = ({ x, y, text, color, o, anchor }) => (
  <text x={x} y={y} fill={color} opacity={o} fontFamily="'Space Grotesk', sans-serif" fontWeight={700} fontSize={34} textAnchor={anchor}>{text}</text>
);

/** A small framed graph panel with a title, used beside the cutaway. */
export const Panel: React.FC<{ x: number; y: number; w: number; h: number; title: string; color: string; o: number; children?: React.ReactNode }> = ({ x, y, w, h, title, color, o, children }) => (
  <g opacity={o} transform={`translate(0 ${(1 - o) * 20})`}>
    <rect x={x} y={y} width={w} height={h} rx={22} fill={P.panel} stroke={color} strokeOpacity={0.6} strokeWidth={3} />
    <text x={x + 24} y={y + 46} fill={color} fontFamily="'Space Grotesk', sans-serif" fontWeight={700} fontSize={32}>{title}</text>
    {children}
  </g>
);
