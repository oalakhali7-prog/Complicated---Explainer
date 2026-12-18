import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Tag } from "../../components/typography/Tag";
import { FONT_DISPLAY } from "../../config/brand";
import { clamp01 } from "../../engine/deterministic";
import { fmtHeight, stackHeight } from "./EarthMoon";
import { FoldCounter, SpaceBackdrop } from "./S1Hook";
import { P } from "./palette";

const START = 20.8;
const GROUND = 1240; // px
const STACK_PX = 880; // the stack always fills this height: the view zooms out instead
const SX = 720; // stack x centre
const EARTH_R = 6.371e6, MOON_D = 3.844e8, MOON_R = 1.737e6;

const Label: React.FC<{ x: number; y: number; text: string; o: number; color?: string; anchor?: "middle" | "start" | "end" }> = ({ x, y, text, o, color = P.text, anchor = "middle" }) => (
  <text x={x} y={y} textAnchor={anchor} fontFamily="Space Grotesk" fontWeight={700} fontSize={40} fill={color} opacity={o} style={{ paintOrder: "stroke", stroke: "rgba(7,10,22,0.85)", strokeWidth: 8 }}>{text}</text>
);

/** Scene 4 (20.8–32.85 s): the stack grows past a person, Everest, then reaches the Moon. Heights to scale. */
export const S4Tower: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = START + f / fps;
  const k = interpolate(t, [20.8, 22.4, 27.3, 30.05, 32.15], [5, 9, 27, 27, 42], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.sin) });
  const H = stackHeight(k);
  const s = STACK_PX / H; // px per metre
  const vis = (px: number) => clamp01((px - 4) / 20) * clamp01((2600 - px) / 600);

  // Person 1.7 m
  const person = 1.7 * s;
  // Mount Everest 8,849 m
  const ev = 8849 * s;
  const evO = vis(ev);
  // Earth below the ground line; enlarged once it would be smaller than 90 px.
  const rReal = EARTH_R * s;
  const rE = Math.max(rReal, 90);
  const earthO = clamp01((2200 - rReal) / 1200);
  // Moon at its average distance above the surface (to scale); body enlarged.
  const moonY = GROUND - MOON_D * s;
  const rM = Math.max(MOON_R * s, 58);
  const moonO = clamp01((moonY + 200) / 300);
  const arrived = clamp01((t - 32.15) / 0.25);
  const kShown = Math.floor(k + 1e-6);
  const layers = Math.pow(2, k);
  return (
    <AbsoluteFill>
      <SpaceBackdrop />
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <defs>
          <linearGradient id="col" x1="0" x2="1">
            <stop offset="0" stopColor={P.paperShade} />
            <stop offset="0.45" stopColor="#fffaf0" />
            <stop offset="1" stopColor={P.paperEdge} />
          </linearGradient>
          <radialGradient id="earthG" cx="0.4" cy="0.35" r="0.75">
            <stop offset="0" stopColor="#6aa3ff" /><stop offset="0.65" stopColor="#2b5fb8" /><stop offset="1" stopColor="#14306a" />
          </radialGradient>
          <radialGradient id="moonG" cx="0.38" cy="0.35" r="0.75">
            <stop offset="0" stopColor="#e9eaf0" /><stop offset="0.7" stopColor="#a7abb8" /><stop offset="1" stopColor="#6c707e" />
          </radialGradient>
        </defs>
        {/* Earth (only once it fits on screen) else plain ground */}
        <rect x={0} y={GROUND} width={1080} height={700} fill="#1a2236" opacity={1 - earthO} />
        <line x1={0} x2={1080} y1={GROUND} y2={GROUND} stroke="#3a4766" strokeWidth={3} opacity={1 - earthO} />
        <g opacity={earthO}>
          <circle cx={SX} cy={GROUND + rE} r={rE} fill="url(#earthG)" />
          <circle cx={SX} cy={GROUND + rE} r={rE + 6} fill="none" stroke={P.earth} strokeOpacity={0.35} strokeWidth={8} />
        </g>
        {/* person */}
        <g opacity={vis(person)} transform={`translate(${SX - 220} ${GROUND}) scale(${person / 170})`}>
          <circle cx={0} cy={-155} r={15} fill={P.dim} />
          <rect x={-18} y={-137} width={36} height={70} rx={14} fill={P.dim} />
          <rect x={-16} y={-72} width={13} height={72} rx={6} fill={P.dim} />
          <rect x={3} y={-72} width={13} height={72} rx={6} fill={P.dim} />
        </g>
        <Label x={SX - 220} y={GROUND - person - 24} text="you" o={vis(person) * clamp01((person - 60) / 40)} />
        {/* Everest */}
        <g opacity={evO}>
          <path d={`M ${SX - 330 - ev * 1.3} ${GROUND} L ${SX - 330 - ev * 0.25} ${GROUND - ev * 0.82} L ${SX - 330} ${GROUND - ev} L ${SX - 330 + ev * 0.35} ${GROUND - ev * 0.7} L ${SX - 330 + ev * 1.2} ${GROUND} Z`} fill="#4b5878" />
          <path d={`M ${SX - 330 - ev * 0.12} ${GROUND - ev * 0.88} L ${SX - 330} ${GROUND - ev} L ${SX - 330 + ev * 0.15} ${GROUND - ev * 0.88} L ${SX - 330 + ev * 0.04} ${GROUND - ev * 0.91} Z`} fill="#e8eef8" />
        </g>
        <Label x={SX - 330} y={GROUND - ev - 26} text="Mount Everest" o={evO * clamp01((ev - 80) / 60)} />
        {/* Moon */}
        <g opacity={moonO}>
          <circle cx={SX + 70} cy={moonY} r={rM} fill="url(#moonG)" />
          <circle cx={SX + 70} cy={moonY} r={rM + 26} fill={P.gold} opacity={0.25 * arrived} />
        </g>
        <Label x={SX + 70 + rM + 20} y={moonY + 14} text="Moon" o={moonO} anchor="start" />
        {/* the stack */}
        <rect x={SX - 40} y={GROUND - STACK_PX} width={80} height={STACK_PX} fill="url(#col)" />
        {layers <= 64 && Array.from({ length: Math.round(layers) - 1 }, (_, i) => (
          <line key={i} x1={SX - 40} x2={SX + 40} y1={GROUND - ((i + 1) * STACK_PX) / layers} y2={GROUND - ((i + 1) * STACK_PX) / layers} stroke={P.paperEdge} strokeWidth={2} opacity={clamp01((64 - layers) / 32)} />
        ))}
        <rect x={SX - 40} y={GROUND - STACK_PX} width={80} height={8} fill={P.gold} />
      </svg>
      <FoldCounter k={kShown} height={fmtHeight(H)} top={260} left={70} />
      <Tag top={120}>Heights to scale · Earth & Moon enlarged</Tag>
      <div style={{ position: "absolute", top: 600, left: 70, fontFamily: FONT_DISPLAY, fontWeight: 500, fontSize: 34, color: P.dim, opacity: clamp01((t - 21.2) / 0.5) * clamp01((18 - k) / 2) }}>paper stack →</div>
    </AbsoluteFill>
  );
};
