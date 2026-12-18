import { AbsoluteFill, Easing, useCurrentFrame, useVideoConfig } from "remotion";
import { Tag } from "../../components/typography/Tag";
import { FONT_DISPLAY } from "../../config/brand";
import { ramp, lerp, seeded } from "../../engine/deterministic";
import { SpaceBackdrop } from "./S1Hook";
import { P } from "./palette";
import { CUE } from "./timeline";

const START = 7.7;

// Paper fibres for the magnified edge (seeded, fixed).
const FIBRES = (() => {
  const r = seeded(11);
  return Array.from({ length: 70 }, () => ({ x: r() * 1300 - 110, y: r() * 200, w: 30 + r() * 120, o: 0.08 + r() * 0.18 }));
})();

/** Scene 2 (7.7–11.3 s): one sheet, magnified, next to a human hair. */
export const S2Thin: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const push = ramp(f, 0, Math.round(3.6 * fps), Easing.inOut(Easing.sin));
  const sheetIn = ramp(f, 0, 14, Easing.out(Easing.cubic));
  const hairIn = ramp(f, Math.round((CUE.hair - START - 0.7) * fps), Math.round((CUE.hair - START - 0.2) * fps), Easing.out(Easing.back(1.5)));
  const bracket = ramp(f, Math.round((CUE.hair - START - 0.1) * fps), Math.round((CUE.hair - START + 0.3) * fps));
  const T = 210; // drawn paper thickness (px)
  const cy = 820;
  return (
    <AbsoluteFill>
      <SpaceBackdrop />
      <AbsoluteFill style={{ transform: `scale(${lerp(1, 1.08, push)})` }}>
        <div style={{ position: "absolute", top: 330, width: "100%", textAlign: "center", fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 80, color: P.text, opacity: sheetIn }}>One sheet, edge-on</div>
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
          <defs>
            <linearGradient id="slab" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#fffaf0" />
              <stop offset="0.5" stopColor={P.paper} />
              <stop offset="1" stopColor={P.paperShade} />
            </linearGradient>
            <radialGradient id="hair" cx="0.38" cy="0.35" r="0.7">
              <stop offset="0" stopColor="#8a5a3c" />
              <stop offset="0.7" stopColor="#4a2c1c" />
              <stop offset="1" stopColor="#2a180f" />
            </radialGradient>
            <clipPath id="slabClip"><rect x={-20} y={cy - T / 2} width={660 * sheetIn + 20} height={T} /></clipPath>
          </defs>
          <g clipPath="url(#slabClip)">
            <rect x={-20} y={cy - T / 2} width={680} height={T} fill="url(#slab)" />
            {FIBRES.map((b, i) => (
              <rect key={i} x={b.x} y={cy - T / 2 + b.y} width={b.w} height={3} rx={1.5} fill="#8c7a5c" opacity={b.o} />
            ))}
          </g>
          {/* hair cross-section, same scale */}
          <g transform={`translate(890 ${cy}) scale(${hairIn})`}>
            <circle r={T * 0.47} fill="url(#hair)" />
            <circle r={T * 0.47} fill="none" stroke="#c08a62" strokeOpacity={0.35} strokeWidth={4} />
          </g>
          {/* bracket */}
          <g opacity={bracket} stroke={P.gold} strokeWidth={6} fill="none" strokeLinecap="round">
            <path d={`M 700 ${cy - T / 2} h 40 M 720 ${cy - T / 2} V ${cy + T / 2} M 700 ${cy + T / 2} h 40`} transform="translate(-30 0)" />
          </g>
        </svg>
        <div style={{ position: "absolute", top: cy + T / 2 + 40, left: 470, width: 400, textAlign: "center", opacity: bracket, fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 70, color: P.gold }}>≈ 0.1 mm</div>
        <div style={{ position: "absolute", top: cy - T / 2 - 90, left: 790, width: 200, textAlign: "center", opacity: hairIn, fontFamily: FONT_DISPLAY, fontWeight: 500, fontSize: 40, color: P.text }}>a hair</div>
        <div style={{ position: "absolute", top: cy - T / 2 - 90, left: 120, opacity: sheetIn, fontFamily: FONT_DISPLAY, fontWeight: 500, fontSize: 40, color: P.text }}>paper</div>
      </AbsoluteFill>
      <Tag top={1180}>Magnified · sizes approximate</Tag>
    </AbsoluteFill>
  );
};
