import { AbsoluteFill, Easing, interpolate } from "remotion";
import { Backdrop } from "../../components/effects/Backdrop";
import { Tag } from "../../components/typography/Tag";
import { FONT_DISPLAY, FONT_TEXT } from "../../config/brand";
import { ramp } from "../../engine/deterministic";
import { P } from "./palette";
import { CUE } from "./timeline";
import { Title } from "./Title";
import { useScene } from "./util";

/** Approximate sRGB colour of a visible wavelength (nm). Outside 400–700 nm returns null. */
const nmToRgb = (nm: number): string | null => {
  if (nm < 395 || nm > 705) return null;
  let r = 0, g = 0, b = 0;
  if (nm < 440) { r = -(nm - 440) / 60; b = 1; }
  else if (nm < 490) { g = (nm - 440) / 50; b = 1; }
  else if (nm < 510) { g = 1; b = -(nm - 510) / 20; }
  else if (nm < 580) { r = (nm - 510) / 70; g = 1; }
  else if (nm < 645) { r = 1; g = -(nm - 645) / 65; }
  else { r = 1; }
  const k = nm > 680 ? 0.55 + 0.45 * (700 - Math.min(nm, 700)) / 20 : nm < 420 ? 0.5 + 0.5 * (nm - 395) / 25 : 1;
  const c = (v: number) => Math.round(255 * Math.pow(Math.max(0, v * k), 0.8));
  return `rgb(${c(r)},${c(g)},${c(b)})`;
};

// Spectrum bar maps 400–1000 nm linearly onto x 110–970.
const BX0 = 110, BX1 = 970, BY = 1000, BH = 64;
const xOfNm = (nm: number) => BX0 + ((nm - 400) / 600) * (BX1 - BX0);
const WAVE_Y = 640, AMP = 95;

/** Scene 2 (12.45–29.45 s): colour is set by wave length; infrared is longer than red. */
export const S2Spectrum: React.FC = () => {
  const { f, at } = useScene("s2-spectrum");
  const k = (sec: number, d = 20) => ramp(f, at(sec), at(sec) + d);

  // wavelength the wave is showing right now
  const nm = interpolate(
    f,
    [at(CUE.blue) - 6, at(CUE.blue) + 12, at(CUE.red) - 8, at(CUE.red) + 12, at(CUE.longer), at(CUE.infrared) + 4],
    [530, 450, 450, 690, 690, 940],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) },
  );
  const lam = 70 + (nm - 400) * 0.26; // on-screen wave length (px), not to scale
  const col = nmToRgb(nm);
  const ir = !col;
  const waveIn = k(CUE.light, 24);
  const phase = (f / 30) * 2.2;
  const pts: string[] = [];
  for (let x = 90; x <= 990; x += 4) {
    const env = Math.min(1, (x - 90) / 60, (990 - x) / 60);
    pts.push(`${x},${(WAVE_Y - Math.sin(((x - 90) / lam) * Math.PI * 2 - phase) * AMP * env).toFixed(1)}`);
  }
  const reveal = 90 + 900 * waveIn;

  // wave-length bracket between two crests, near the centre
  const len = k(CUE.color - 0.4, 14);
  const cOff = (phase + Math.PI / 2) / (2 * Math.PI);
  const crest0 = 90 + lam * (Math.ceil((380 - 90) / lam - cOff) + cOff);
  const bar = k(CUE.redLongest - 0.2, 22);
  const eyeBracket = k(CUE.eyesCatch - 0.3, 16);
  const irBand = k(CUE.infrared - 0.6, 18);
  const still = k(CUE.stillLight, 16);
  const noEye = k(CUE.eyesDont, 14);

  const waveColor = col ?? P.irGhost;
  const title =
    f < at(CUE.blue) - 4 ? "Light is a wave" : f < at(CUE.redLongest) - 4 ? "Wave length = colour" : f < at(CUE.longer) ? "Where your eyes stop" : "Past red: infrared";
  const titleKey = [at(0), at(CUE.blue) - 4, at(CUE.redLongest) - 4, at(CUE.longer)].filter((x) => x <= f).pop()!;
  const titleO = Math.min(ramp(f, titleKey, titleKey + 8), 1);

  const rainbow = Array.from({ length: 31 }, (_, i) => 400 + i * 10);
  return (
    <AbsoluteFill>
      <Backdrop top={P.bgTop} bottom={P.bgBottom} />
      <Title opacity={titleO}>{title.replace("colour", "color")}</Title>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <defs>
          <clipPath id="s2reveal"><rect x={0} y={0} width={reveal} height={1920} /></clipPath>
          <linearGradient id="s2rainbow" x1="0" x2="1">
            {rainbow.map((n) => (
              <stop key={n} offset={(n - 400) / 300} stopColor={nmToRgb(Math.min(n, 700)) ?? "#000"} />
            ))}
          </linearGradient>
          <pattern id="s2hatch" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="18" height="18" fill="#12121c" />
            <line x1="0" y1="0" x2="0" y2="18" stroke={P.irGhost} strokeOpacity={0.75} strokeWidth="6" />
          </pattern>
        </defs>

        {/* the wave */}
        <g clipPath="url(#s2reveal)">
          <polyline points={pts.join(" ")} fill="none" stroke={waveColor} strokeWidth={ir ? 6 : 9} strokeLinecap="round" strokeLinejoin="round"
            strokeDasharray={ir ? "14 16" : undefined} opacity={ir ? 0.85 : 1}
            style={{ filter: ir ? undefined : `drop-shadow(0 0 14px ${waveColor})` }} />
        </g>
        {/* one wave length */}
        <g opacity={len}>
          <line x1={crest0} y1={WAVE_Y - AMP - 34} x2={crest0 + lam} y2={WAVE_Y - AMP - 34} stroke={P.text} strokeWidth={3} />
          <line x1={crest0} y1={WAVE_Y - AMP - 48} x2={crest0} y2={WAVE_Y - AMP - 20} stroke={P.text} strokeWidth={3} />
          <line x1={crest0 + lam} y1={WAVE_Y - AMP - 48} x2={crest0 + lam} y2={WAVE_Y - AMP - 20} stroke={P.text} strokeWidth={3} />
          <text x={crest0 + lam / 2} y={WAVE_Y - AMP - 62} fill={P.text} fontFamily={FONT_TEXT} fontWeight={700} fontSize={34} textAnchor="middle">one wave</text>
        </g>
        {/* colour word under the wave */}
        <text x={540} y={WAVE_Y + AMP + 90} fill={waveColor} style={{ filter: "brightness(1.7) saturate(0.8)" }} fontFamily={FONT_DISPLAY} fontWeight={700} fontSize={60} textAnchor="middle"
          opacity={ramp(f, at(CUE.blue) - 4, at(CUE.blue) + 8) * (1 - ramp(f, at(CUE.redLongest) - 6, at(CUE.redLongest) + 4)) + ramp(f, at(CUE.infrared), at(CUE.infrared) + 10)}>
          {nm < 470 ? "blue: short waves" : nm < 650 ? "" : nm < 705 ? "red: longer waves" : "infrared: even longer"}
        </text>

        {/* spectrum bar */}
        <g opacity={bar} transform={`translate(0 ${(1 - bar) * 30})`}>
          <rect x={xOfNm(400)} y={BY} width={xOfNm(700) - xOfNm(400)} height={BH} rx={10} fill="url(#s2rainbow)" />
          <rect x={xOfNm(700) + 4} y={BY} width={(BX1 - xOfNm(700) - 4) * irBand} height={BH} rx={10} fill="url(#s2hatch)" stroke={P.irGhost} strokeOpacity={0.6} strokeWidth={2} strokeDasharray="10 8" />
          <text x={(xOfNm(700) + BX1) / 2} y={BY + BH + 56} fill={P.irGhost} fontFamily={FONT_DISPLAY} fontWeight={700} fontSize={40} textAnchor="middle" opacity={irBand} style={{ filter: "brightness(1.5)" }}>INFRARED</text>
          <text x={xOfNm(400)} y={BY + BH + 56} fill={P.dim} fontFamily={FONT_TEXT} fontWeight={500} fontSize={30}>shorter</text>
          <text x={xOfNm(700)} y={BY + BH + 56} fill={P.dim} fontFamily={FONT_TEXT} fontWeight={500} fontSize={30} textAnchor="end">longer</text>
          {/* current wave's place on the bar */}
          <g transform={`translate(${xOfNm(nm)} 0)`}>
            <path d={`M -18 ${BY - 30} L 18 ${BY - 30} L 0 ${BY - 6} Z`} fill={P.text} />
          </g>
          {/* your eyes bracket */}
          <g opacity={eyeBracket}>
            <path d={`M ${xOfNm(400)} ${BY - 50} L ${xOfNm(400)} ${BY - 70} L ${xOfNm(700)} ${BY - 70} L ${xOfNm(700)} ${BY - 50}`} fill="none" stroke={P.text} strokeWidth={4} />
            <Eye cx={(xOfNm(400) + xOfNm(700)) / 2} cy={BY - 118} s={1} />
          </g>
          {/* your eyes don't react */}
          <g opacity={noEye}>
            <Eye cx={(xOfNm(700) + BX1) / 2} cy={BY - 96} s={0.85} crossed />
          </g>
          {/* still light: bracket over the whole bar */}
          <g opacity={still}>
            <path d={`M ${BX0} ${BY + BH + 100} L ${BX0} ${BY + BH + 118} L ${BX1} ${BY + BH + 118} L ${BX1} ${BY + BH + 100}`} fill="none" stroke={P.accent} strokeWidth={4} />
            <text x={540} y={BY + BH + 168} fill={P.accent} fontFamily={FONT_DISPLAY} fontWeight={700} fontSize={40} textAnchor="middle">all of it is light</text>
          </g>
        </g>
      </svg>
      <Tag top={330} opacity={bar * 0.9}>Simplified · not to scale</Tag>
    </AbsoluteFill>
  );
};

const Eye: React.FC<{ cx: number; cy: number; s: number; crossed?: boolean }> = ({ cx, cy, s, crossed }) => (
  <g transform={`translate(${cx} ${cy}) scale(${s})`}>
    <path d="M -58 0 Q 0 -44 58 0 Q 0 44 -58 0 Z" fill="#0d1220" stroke={P.text} strokeWidth={4} />
    <circle r={19} fill={crossed ? "#2a2f3d" : "#5a8fd6"} />
    <circle r={9} fill="#05070c" />
    {crossed && <line x1={-62} y1={38} x2={62} y2={-38} stroke={P.irGhost} strokeWidth={7} strokeLinecap="round" style={{ filter: "brightness(1.4)" }} />}
  </g>
);
