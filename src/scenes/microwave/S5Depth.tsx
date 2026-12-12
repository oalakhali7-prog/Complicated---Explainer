import { AbsoluteFill, Easing, useCurrentFrame, useVideoConfig } from "remotion";
import { useMemo } from "react";
import { Backdrop } from "../../components/effects/Backdrop";
import { C, FONT_DISPLAY, FONT_TEXT } from "../../config/brand";
import { ramp } from "../../engine/deterministic";
import { CUE } from "./timeline";

const PX_CM = 100;             // 1 cm = 100 px
const BW = 8 * PX_CM, BH = 3 * PX_CM; // food block: 8 cm × 3 cm cross-section

// Heat map ~ exp(−d/Dp), d = distance from the nearest surface.
// Dp: power penetration depth. ≈0.05 cm near 20 GHz (Debye estimate for water,
// drawn slightly thicker than to-scale so it is visible), ≈1.3 cm at 2.45 GHz
// (schematic; USDA quotes 1–1.5 inches of penetration in food).
const heatImage = (DpCm: number) => {
  const c = document.createElement("canvas"); c.width = BW / 2; c.height = BH / 2;
  const ctx = c.getContext("2d")!;
  const img = ctx.createImageData(c.width, c.height);
  const ramp3 = (v: number) => {
    // dark blue → amber → orange-red
    const a = [29, 53, 87], b = [255, 179, 71], d = [214, 40, 40];
    const [p, q, s] = v < 0.5 ? [a, b, v * 2] : [b, d, (v - 0.5) * 2];
    return p.map((x, i) => x + (q[i] - x) * s);
  };
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
    const dCm = Math.min(x, c.width - 1 - x, y, c.height - 1 - y) * 2 / PX_CM;
    const v = Math.min(1, Math.exp(-dCm / DpCm) * 1.05);
    const [r, g, b] = ramp3(v);
    const k = (y * c.width + x) * 4;
    img.data[k] = r; img.data[k + 1] = g; img.data[k + 2] = b; img.data[k + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return c.toDataURL();
};

const Ruler: React.FC<{ y: number; o: number }> = ({ y, o }) => (
  <svg width={1080} height={70} style={{ position: "absolute", top: y, opacity: o }}>
    <line x1={140} y1={10} x2={140 + BW} y2={10} stroke={C.dim} strokeWidth={2} />
    {Array.from({ length: 9 }, (_, i) => (
      <g key={i}>
        <line x1={140 + i * PX_CM} y1={10} x2={140 + i * PX_CM} y2={26} stroke={C.dim} strokeWidth={2} />
        {(i === 0 || i === 4 || i === 8) && <text x={140 + i * PX_CM} y={56} fill={C.dim} fontFamily={FONT_TEXT} fontSize={26} textAnchor="middle">{i} cm</text>}
      </g>
    ))}
  </svg>
);

/** Waves entering from the top, amplitude decaying with depth. */
const Waves: React.FC<{ top: number; DpCm: number; color: string; phase: number; o: number }> = ({ top, DpCm, color, phase, o }) => {
  const xs = [300, 540, 780];
  return (
    <svg width={1080} height={BH + 200} style={{ position: "absolute", top: top - 50, opacity: o }}>
      {xs.map((x0) => {
        const pts: string[] = [];
        for (let yy = 0; yy <= 50 + BH * 0.95; yy += 4) {
          const depth = Math.max(0, yy - 50) / PX_CM;
          const amp = 26 * Math.exp(-depth / (2 * DpCm));
          if (amp < 0.8 && yy > 50) break;
          pts.push(`${(x0 + amp * Math.sin(yy / 18 - phase)).toFixed(1)},${yy}`);
        }
        return <polyline key={x0} points={pts.join(" ")} fill="none" stroke={color} strokeWidth={5} strokeLinecap="round" opacity={0.9} />;
      })}
    </svg>
  );
};

const Panel: React.FC<{ top: number; title: string; sub: string; color: string; img: string; heat: number; o: number; DpCm: number; phase: number }> = ({ top, title, sub, color, img, heat, o, DpCm, phase }) => (
  <div style={{ position: "absolute", top: 0, left: 0, width: 1080, height: 1920, opacity: o }}>
    <div style={{ position: "absolute", top: top - 112, left: 140, fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 54, color }}>{title}</div>
    <div style={{ position: "absolute", top: top - 118, right: 140, fontFamily: FONT_TEXT, fontWeight: 500, fontSize: 32, color: C.text, textAlign: "right", lineHeight: 1.2, whiteSpace: "pre-line" }}>{sub}</div>
    <div style={{ position: "absolute", top, left: 140, width: BW, height: BH, borderRadius: 28, overflow: "hidden", background: "#1d3557", boxShadow: "0 20px 60px rgba(0,0,0,0.5)" }}>
      <img src={img} style={{ width: "100%", height: "100%", opacity: heat, imageRendering: "auto" }} />
    </div>
    <Waves top={top} DpCm={DpCm} color={color} phase={phase} o={Math.min(1, heat * 3)} />
  </div>
);

/** Scene 5 (41.70–53.15 s): being off the peak lets the waves get further in. */
export const S5Depth: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s0 = Math.round(41.7 * fps);
  const at = (sec: number) => Math.round(sec * fps) - s0;
  const t = f / fps;
  const hi = useMemo(() => heatImage(0.06), []);
  const lo = useMemo(() => heatImage(1.3), []);
  const p1 = ramp(f, 4, 18); // food cross-section is shown right away; heat arrives at "near 20 GHz"
  const h1 = ramp(f, at(CUE.near20), at(47.0), Easing.out(Easing.quad));
  const p2 = ramp(f, at(CUE.at245) - 8, at(CUE.at245) + 8);
  const h2 = ramp(f, at(CUE.fade), at(52.6), Easing.out(Easing.quad));
  return (
    <AbsoluteFill>
      <Backdrop top="#152231" />
      <div style={{ position: "absolute", top: 180, width: "100%", textAlign: "center", fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 58, color: C.text, opacity: ramp(f, 0, 14) }}>
        Where the energy ends up
      </div>
      <Panel top={420} title="≈ 20 GHz" sub={"stops in a thin\nouter skin"} color={C.field} img={hi} heat={h1} o={p1} DpCm={0.06} phase={t * 9} />
      <Panel top={900} title="2.45 GHz" sub={"reaches a few\ncentimetres in"} color={C.heat1} img={lo} heat={h2} o={p2} DpCm={1.3} phase={t * 9} />
      <Ruler y={900 + BH + 12} o={p2} />
      <div style={{ position: "absolute", top: 272, width: "100%", textAlign: "center", fontFamily: FONT_TEXT, fontSize: 26, color: C.dim, opacity: p1 }}>
        Cross-section of food · schematic, depths vary with the food
      </div>
    </AbsoluteFill>
  );
};
