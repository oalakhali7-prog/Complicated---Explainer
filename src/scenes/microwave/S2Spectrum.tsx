import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Backdrop } from "../../components/effects/Backdrop";
import { C, FONT_DISPLAY, FONT_TEXT } from "../../config/brand";
import { ramp } from "../../engine/deterministic";
import { CUE } from "./timeline";

// Debye relaxation for liquid water at ~25 °C (Δε ≈ 73, τ ≈ 8.3 ps → f_c ≈ 19 GHz).
// Dielectric loss ε''(f) = Δε·(f/fc)/(1+(f/fc)²). A broad peak, not a resonance.
const FC = 19.2, DE = 73;
const loss = (fGHz: number) => (DE * (fGHz / FC)) / (1 + (fGHz / FC) ** 2);
const X0 = 150, X1 = 950, Y0 = 1110, Y1 = 520; // plot box (px)
const LMIN = 0, LMAX = 2; // log10 GHz: 1 … 100 GHz
const xOf = (fGHz: number) => X0 + ((Math.log10(fGHz) - LMIN) / (LMAX - LMIN)) * (X1 - X0);
const yOf = (v: number) => Y0 - (v / (DE / 2)) * (Y0 - Y1) * 0.92;

const PTS = Array.from({ length: 161 }, (_, i) => 10 ** (LMIN + ((LMAX - LMIN) * i) / 160));
const PATH = PTS.map((g, i) => `${i ? "L" : "M"}${xOf(g).toFixed(1)},${yOf(loss(g)).toFixed(1)}`).join(" ");
const AREA = `${PATH} L${X1},${Y0} L${X0},${Y0} Z`;
const PATH_LEN = 1500;

/** Scene 2 (5.75–15.55 s): water's absorption peak vs the oven frequency. */
export const S2Spectrum: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s0 = Math.round(5.75 * fps);
  const at = (sec: number) => Math.round(sec * fps) - s0; // narration time → local frame
  const draw = ramp(f, at(CUE.sweetSpot), at(9.6), Easing.inOut(Easing.cubic));
  const peak = ramp(f, at(CUE.twentyGHz), at(CUE.twentyGHz) + 12, Easing.out(Easing.back(1.6)));
  const oven = ramp(f, at(CUE.ovenRuns), at(CUE.ovenRuns) + 12, Easing.out(Easing.back(1.6)));
  const zoom = interpolate(f, [0, 300], [1.0, 1.05]);
  const xp = xOf(FC), yp = yOf(loss(FC));
  const xo = xOf(2.45), yo = yOf(loss(2.45));
  return (
    <AbsoluteFill>
      <Backdrop top="#13202b" />
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: "50% 45%" }}>
        <div style={{ position: "absolute", top: 230, width: "100%", textAlign: "center", fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 62, color: C.text, opacity: ramp(f, 0, 12) }}>
          How strongly water<br />soaks up energy
        </div>
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <defs>
            <linearGradient id="fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={C.field} stopOpacity={0.35} />
              <stop offset="1" stopColor={C.field} stopOpacity={0} />
            </linearGradient>
            <clipPath id="reveal"><rect x={X0} y={0} width={(X1 - X0) * draw} height={1920} /></clipPath>
          </defs>
          {/* axes */}
          <line x1={X0} y1={Y0} x2={X1 + 10} y2={Y0} stroke={C.dim} strokeWidth={3} />
          <line x1={X0} y1={Y0} x2={X0} y2={Y1 - 40} stroke={C.dim} strokeWidth={3} />
          {[1, 2, 5, 10, 20, 50, 100].map((g) => (
            <line key={g} x1={xOf(g)} y1={Y0} x2={xOf(g)} y2={Y0 + (g === 1 || g === 10 || g === 100 ? 18 : 10)} stroke={C.dim} strokeWidth={3} />
          ))}
          {[[1, "1"], [10, "10"], [100, "100 GHz"]].map(([g, l]) => (
            <text key={String(g)} x={xOf(g as number)} y={Y0 + 62} fill={C.dim} fontFamily={FONT_TEXT} fontWeight={500} fontSize={34} textAnchor={g === 100 ? "end" : "middle"}>{l}</text>
          ))}
          <text x={X1} y={Y0 + 112} fill={C.dim} fontFamily={FONT_TEXT} fontSize={30} textAnchor="end">frequency (log scale) →</text>
          <text x={X0 - 24} y={Y1 + 40} fill={C.dim} fontFamily={FONT_TEXT} fontSize={30} textAnchor="end" transform={`rotate(-90 ${X0 - 24} ${Y1 + 40})`}>absorption →</text>
          {/* curve */}
          <g clipPath="url(#reveal)">
            <path d={AREA} fill="url(#fill)" />
            <path d={PATH} fill="none" stroke={C.field} strokeWidth={8} strokeLinecap="round" strokeDasharray={PATH_LEN} strokeDashoffset={0} style={{ filter: "drop-shadow(0 0 10px rgba(76,201,240,0.6))" }} />
          </g>
          {/* peak marker */}
          <g opacity={peak}>
            <line x1={xp} y1={yp} x2={xp} y2={Y0} stroke={C.field} strokeWidth={3} strokeDasharray="10 10" />
            <circle cx={xp} cy={yp} r={16 * peak} fill={C.field} />
            <circle cx={xp} cy={yp} r={34 * peak} fill="none" stroke={C.field} strokeWidth={3} opacity={0.5} />
            <text x={xp} y={yp - 58} fill={C.field} fontFamily={FONT_DISPLAY} fontWeight={700} fontSize={56} textAnchor="middle">≈ 20 GHz</text>
            <text x={xp} y={yp - 112} fill={C.text} fontFamily={FONT_TEXT} fontWeight={500} fontSize={32} textAnchor="middle">water’s sweet spot</text>
          </g>
          {/* oven marker */}
          <g opacity={oven}>
            <line x1={xo} y1={yo - 10} x2={xo} y2={Y0} stroke={C.heat1} strokeWidth={4} />
            <circle cx={xo} cy={yo} r={15 * oven} fill={C.heat1} />
            <text x={xo + 30} y={yo - 160} fill={C.heat1} fontFamily={FONT_DISPLAY} fontWeight={700} fontSize={56} textAnchor="start">2.45 GHz</text>
            <text x={xo + 30} y={yo - 112} fill={C.text} fontFamily={FONT_TEXT} fontWeight={500} fontSize={32} textAnchor="start">your oven</text>
            <line x1={xo + 24} y1={yo - 100} x2={xo + 8} y2={yo - 20} stroke={C.heat1} strokeWidth={3} />
          </g>
        </svg>
        <div style={{ position: "absolute", top: 1255, width: "100%", textAlign: "center", fontFamily: FONT_TEXT, fontSize: 26, color: C.dim, opacity: ramp(f, at(9), at(9) + 15) }}>
          Liquid water, room temperature · simplified (Debye) model
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
