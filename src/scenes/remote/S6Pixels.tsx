import { AbsoluteFill, Easing } from "remotion";
import { Backdrop } from "../../components/effects/Backdrop";
import { Tag } from "../../components/typography/Tag";
import { FONT_DISPLAY } from "../../config/brand";
import { lerp, ramp } from "../../engine/deterministic";
import { P } from "./palette";
import { CUE } from "./timeline";
import { Title } from "./Title";
import { useScene } from "./util";

// 2×2 colour-pixel cell; how much of the infrared each one registers (illustrative).
const CELLS = [
  { x: 0, y: 0, col: "#ff4a4a", name: "R", leak: 0.75 },
  { x: 1, y: 0, col: "#3fd07a", name: "G", leak: 0.35 },
  { x: 0, y: 1, col: "#3fd07a", name: "G", leak: 0.35 },
  { x: 1, y: 1, col: "#4a7dff", name: "B", leak: 0.6 },
];
const SZ = 210, GAP = 18, X0 = 540 - SZ - GAP / 2, Y0 = 470;

/** Scene 6 (51.5–57.15 s): the sensor only has red, green and blue pixels; infrared leaks into them → pale purple. */
export const S6Pixels: React.FC = () => {
  const { f, at, len } = useScene("s6-pixels");
  const intro = ramp(f, 0, 16);
  const hit = ramp(f, at(CUE.leaks) - 6, at(CUE.leaks) + 24, Easing.out(Easing.cubic));
  const mix = ramp(f, at(CUE.pale) - 10, at(CUE.purple) + 8, Easing.out(Easing.cubic));
  const zoom = lerp(1, 1.04, ramp(f, 0, len));
  const arrowT = (f % 30) / 30;
  return (
    <AbsoluteFill>
      <Backdrop top={P.bgTop} bottom={P.bgBottom} />
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: "50% 40%" }}>
        <Title opacity={intro}>Pixels only know<br />red, green and blue</Title>
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <defs>
            <radialGradient id="s6glow">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="0.25" stopColor="#efdcff" />
              <stop offset="0.55" stopColor="#c08cff" stopOpacity={0.8} />
              <stop offset="1" stopColor="#8a4fff" stopOpacity={0} />
            </radialGradient>
          </defs>
          {/* infrared coming in (schematic) */}
          {[0, 1, 2].map((i) => (
            <line key={i} x1={360 + i * 180} y1={Y0 - 130 + arrowT * 40} x2={360 + i * 180} y2={Y0 - 50 + arrowT * 40}
              stroke={P.irGhost} strokeWidth={6} strokeDasharray="12 10" strokeLinecap="round" opacity={hit * (1 - arrowT * 0.6)} />
          ))}
          {CELLS.map((c, i) => {
            const x = X0 + c.x * (SZ + GAP), y = Y0 + c.y * (SZ + GAP);
            const fill = c.leak * hit;
            return (
              <g key={i} opacity={intro}>
                <rect x={x} y={y} width={SZ} height={SZ} rx={18} fill="#121726" stroke={c.col} strokeWidth={5} />
                <rect x={x + 10} y={y + 10 + (SZ - 20) * (1 - fill)} width={SZ - 20} height={(SZ - 20) * fill} rx={10} fill={c.col} opacity={0.85} />
                <text x={x + SZ / 2} y={y + SZ / 2 + 26} fill={P.text} fontFamily={FONT_DISPLAY} fontWeight={700} fontSize={76} textAnchor="middle">{c.name}</text>
              </g>
            );
          })}
          {/* the mix */}
          <g opacity={mix}>
            {CELLS.map((c, i) => {
              const x = X0 + c.x * (SZ + GAP) + SZ / 2, y = Y0 + c.y * (SZ + GAP) + SZ / 2;
              return <line key={i} x1={x} y1={y + 70} x2={lerp(x, 540, mix)} y2={lerp(y + 70, 1110, mix)} stroke={c.col} strokeWidth={5} opacity={0.7} />;
            })}
            <circle cx={540} cy={1110} r={150 * mix} fill="url(#s6glow)" />
          </g>
        </svg>
      </AbsoluteFill>
      <Tag top={1245} opacity={mix * 0.9}>Simplified · colour varies by camera</Tag>
    </AbsoluteFill>
  );
};
