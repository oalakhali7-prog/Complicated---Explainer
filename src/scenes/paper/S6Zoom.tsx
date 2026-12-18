import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Backdrop } from "../../components/effects/Backdrop";
import { ramp } from "../../engine/deterministic";
import { FONT_DISPLAY, FONT_TEXT } from "../../config/brand";
import { Note } from "./Overlays";
import { P, SHEET_M } from "./palette";

const T0 = 51.0;
const GROUND = 1180, COL = 760, CX = 470, CW = 80;
// fold count over time (narration: "keep going" 53.2, "23 folds" 54.3, "42 folds" 58.7, "past the Moon" 60.0)
const N_KEYS: [number, number][] = [[51.2, 7], [53.9, 14], [55.0, 23], [58.55, 23], [60.1, 42]];
const nAt = (t: number) => interpolate(t, N_KEYS.map((k) => k[0]), N_KEYS.map((k) => k[1]), { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.sin) });

const fmt = (m: number) => {
  if (m < 0.01) return `${(m * 1000).toFixed(1)} mm`;
  if (m < 1) return `${Math.round(m * 100)} cm`;
  if (m < 1000) return `${Math.round(m)} m`;
  const km = m / 1000;
  return km < 10 ? `${km.toFixed(1)} km` : `${Math.round(km).toLocaleString("en-US")} km`;
};

/** Scene 6 (51.0–61.2 s): the stack keeps its size on screen while the world shrinks around it. */
export const S6Zoom: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = T0 + f / fps;
  const n = nAt(t);
  const H = SHEET_M * 2 ** n;
  const s = COL / H; // px per metre
  const intro = ramp(f, 0, 12);
  // Earth & Moon drawn enlarged when they get tiny (labelled)
  const E = interpolate(Math.log10(H), [7, 8.3], [1, 4], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const Rpx = 6.371e6 * s * E;
  const moonY = GROUND - 384.4e6 * s, moonR = 1.737e6 * s * E;
  const lm = (hPx: number) => interpolate(hPx, [3, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * interpolate(hPx, [1000, 1500], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const personH = 1.7 * s, towerH = 828 * s, bookH = 0.013 * s;
  const layerPx = COL / 2 ** n;
  return (
    <AbsoluteFill>
      <Backdrop top="#141d33" bottom={P.bg0} />
      <svg width={1080} height={1920} style={{ position: "absolute", opacity: intro }}>
        <defs>
          <radialGradient id="earth" cx="0.4" cy="0.35" r="0.7"><stop offset="0" stopColor="#4f8fd6" /><stop offset="0.7" stopColor="#1f4f8a" /><stop offset="1" stopColor="#0f2a4f" /></radialGradient>
          <radialGradient id="moonG" cx="0.4" cy="0.35" r="0.7"><stop offset="0" stopColor="#eef1f5" /><stop offset="1" stopColor="#8a929e" /></radialGradient>
          <pattern id="layers" width="10" height={Math.max(layerPx, 0.0001)} patternUnits="userSpaceOnUse" y={GROUND}>
            <rect width="10" height={Math.max(layerPx, 0.0001)} fill={P.paper} />
            <rect width="10" height={Math.max(layerPx * 0.22, 0.5)} fill={P.paperEdge} />
          </pattern>
        </defs>
        {/* ground: flat while Earth is huge, then a curved planet */}
        {Rpx > 30000 ? (
          <rect x={0} y={GROUND} width={1080} height={1920 - GROUND} fill="#13233c" />
        ) : (
          <circle cx={CX} cy={GROUND + Rpx} r={Rpx} fill="url(#earth)" />
        )}
        {/* landmarks at true scale (until they vanish) */}
        <g opacity={lm(bookH)}>
          <rect x={CX + 90} y={GROUND - bookH} width={Math.min(bookH * 2.2, 220)} height={bookH} rx={6} fill="#2f6f8f" />
          <text x={CX + 90} y={GROUND - bookH - 18} fill={P.text} fontFamily={FONT_TEXT} fontWeight={600} fontSize={30} opacity={bookH < 1500 ? 1 : 0}>notebook</text>
        </g>
        <g opacity={lm(personH)} transform={`translate(${CX + 160}, ${GROUND}) scale(${personH / 170})`}>
          <circle cx={0} cy={-155} r={15} fill="#8fa3c4" />
          <rect x={-18} y={-136} width={36} height={70} rx={14} fill="#8fa3c4" />
          <rect x={-16} y={-72} width={14} height={72} rx={7} fill="#8fa3c4" />
          <rect x={2} y={-72} width={14} height={72} rx={7} fill="#8fa3c4" />
        </g>
        <g opacity={lm(towerH)} transform={`translate(${CX + 220}, ${GROUND}) scale(${towerH / 828})`}>
          <path d="M -40 0 L -34 -300 L -24 -300 L -20 -520 L -12 -520 L -8 -640 L -3 -640 L 0 -828 L 3 -640 L 8 -640 L 12 -520 L 20 -520 L 24 -300 L 34 -300 L 40 0 Z" fill="#8fa3c4" />
        </g>
        {/* the Moon */}
        {moonY > -200 && (
          <g>
            <circle cx={CX + 150} cy={moonY} r={Math.max(moonR, 4)} fill="url(#moonG)" />
            <text x={CX + 150 + Math.max(moonR, 4) + 20} y={moonY + 12} fill={P.moon} fontFamily={FONT_DISPLAY} fontWeight={700} fontSize={40}>Moon</text>
          </g>
        )}
        {/* the stack */}
        <rect x={CX - CW / 2} y={GROUND - COL} width={CW} height={COL} fill={layerPx > 2.5 ? "url(#layers)" : P.paper} />
        <rect x={CX - CW / 2} y={GROUND - COL} width={CW} height={COL} fill="none" stroke={P.gold} strokeWidth={2} opacity={0.6} />
        {/* landmark labels */}
        <text x={CX + 190} y={GROUND - Math.min(personH, 2000) - 20} fill={P.text} fontFamily={FONT_TEXT} fontWeight={600} fontSize={30} opacity={lm(personH) * (personH > 60 ? 1 : 0)}>a person</text>
        <text x={CX + 270} y={GROUND - towerH * 0.55} fill={P.text} fontFamily={FONT_TEXT} fontWeight={600} fontSize={30} opacity={lm(towerH) * (towerH > 200 ? 1 : 0)}>tallest building</text>
        <text x={CX + 270} y={GROUND - towerH * 0.55 + 38} fill={P.dim} fontFamily={FONT_TEXT} fontWeight={500} fontSize={28} opacity={lm(towerH) * (towerH > 200 ? 1 : 0)}>828 m</text>
      </svg>
      <div style={{ position: "absolute", top: 160, width: "100%", textAlign: "center", opacity: intro }}>
        <div style={{ fontFamily: FONT_TEXT, fontWeight: 500, fontSize: 34, color: P.dim, letterSpacing: 6, textTransform: "uppercase" }}>folds</div>
        <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 140, lineHeight: 1, color: P.gold }}>{Math.floor(n + 0.001)}</div>
        <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 56, color: P.text, marginTop: 6 }}>{fmt(SHEET_M * 2 ** Math.floor(n + 0.001))}</div>
      </div>
      <Note top={1240} opacity={intro}>if each sheet is 0.1 mm{E > 1.2 ? " · Earth and Moon drawn 4× bigger" : ""}</Note>
    </AbsoluteFill>
  );
};
