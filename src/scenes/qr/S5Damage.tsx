import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { lerp, wobble } from "../../engine/deterministic";
import { Bg, fade, Label, MessageChip } from "./Frame";
import { QRGrid } from "./QRGrid";
import { CELLS, isDark, isFinder, N, TEXT } from "./qr";
import { inScratch, inStain, insidePoly, RIP, SCRATCH, STAIN } from "./damage";
import { Q } from "./theme";
import { startOf, W } from "./timeline";

type Hit = { kind: "scratch" | "stain" | "rip"; order: number };
const HITS = new Map<number, Hit>();
for (const [r, c] of CELLS) {
  if (isFinder(r, c)) continue;
  const x = c + 0.5, y = r + 0.5;
  if (inScratch(x, y)) HITS.set(r * N + c, { kind: "scratch", order: 0 });
  else if (inStain(x, y)) HITS.set(r * N + c, { kind: "stain", order: 0 });
  else if (insidePoly(RIP, x, y)) HITS.set(r * N + c, { kind: "rip", order: 0 });
}
// repair order: by distance from the code centre, so it reads as a puzzle filling in
const keys = [...HITS.keys()].sort((a, b) => Math.hypot((a % N) - 14, Math.floor(a / N) - 14) - Math.hypot((b % N) - 14, Math.floor(b / N) - 14));
keys.forEach((k, i) => (HITS.get(k)!.order = i / keys.length));

// stain outline: wobbly circle
const stainPath = (() => {
  let d = "";
  for (let i = 0; i <= 48; i++) {
    const a = (i / 48) * Math.PI * 2, rr = STAIN.r * (1 + 0.12 * Math.sin(a * 3 + 1) + 0.07 * Math.sin(a * 7));
    d += `${i ? "L" : "M"} ${STAIN.cx + Math.cos(a) * rr} ${STAIN.cy + Math.sin(a) * rr} `;
  }
  return d + "Z";
})();

export const S5Damage: React.FC = () => {
  const { fps } = useVideoConfig();
  const t = (useCurrentFrame() + startOf("s5-damage")) / fps;
  const tS = W("scratch,"), tT = W("stain"), tR = W("rip", 2), fix = W("works", 2) - 0.05, fixEnd = W("puzzle.") + 0.5;
  const scratch = interpolate(t, [tS, tS + 0.45], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const stain = interpolate(t, [tT, tT + 0.5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const rip = interpolate(t, [tR, tR + 0.3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.quad) });
  const repair = fade(t, fix, fixEnd);
  const shapesOut = 1 - fade(t, fix + 0.2, fixEnd);
  const sx = (x: number) => x; // module coords
  const { a, b, w } = SCRATCH;
  // how much is currently missing (for the chip)
  const lostNow = [...HITS.values()].filter((h) => (h.kind === "scratch" ? scratch > 0.5 : h.kind === "stain" ? stain > 0.5 : rip > 0.5) && repair < h.order + 0.02).length / HITS.size;
  const chip = TEXT.split("").map((ch, i) => (ch !== " " && ((i * 7) % 11) / 11 < lostNow * 0.5 ? "?" : ch)).join("");

  return (
    <AbsoluteFill>
      <Bg glow={repair > 0 ? Q.backup : Q.damage} glowOpacity={repair > 0 ? 0.16 * Math.sin(Math.PI * repair) : 0.1 * rip} />
      <QRGrid tiltX={wobble(t * 0.3, 5) * 2} tiltY={wobble(t * 0.3, 6) * 3}
        cell={(r, c) => {
          const h = HITS.get(r * N + c);
          const dark = isDark(r, c);
          if (h) {
            const hit = h.kind === "scratch" ? scratch > 0.4 : h.kind === "stain" ? stain > 0.4 : rip > 0.3;
            const back = fade(repair, h.order, h.order + 0.12);
            if (hit && back < 1) {
              if (back <= 0) return { fill: Q.hole, scale: 0.9 };
              return { fill: Q.backup, scale: lerp(0.5, 1, back), opacity: dark ? 1 : 1 - back };
            }
            if (hit && back >= 1) {
              const flash = 1 - fade(repair, h.order + 0.12, h.order + 0.3);
              return dark ? { fill: flash > 0 ? Q.backup : Q.ink } : flash > 0 ? { fill: Q.backup, opacity: 0.35 * flash } : null;
            }
          }
          return dark ? { fill: Q.ink } : null;
        }}
        over={
          <g opacity={shapesOut}>
            <line x1={a[0]} y1={a[1]} x2={lerp(a[0], b[0], scratch)} y2={lerp(a[1], b[1], scratch)} stroke={Q.damage} strokeWidth={w * 0.55} strokeLinecap="round" opacity={scratch > 0 ? 0.9 : 0} />
            <path d={stainPath} fill="#a0522d" opacity={0.42 * stain} transform={`translate(${STAIN.cx} ${STAIN.cy}) scale(${lerp(0.3, 1, stain)}) translate(${-STAIN.cx} ${-STAIN.cy})`} />
            <path d={stainPath} fill="none" stroke={Q.damage} strokeWidth={0.18} opacity={stain} transform={`translate(${STAIN.cx} ${STAIN.cy}) scale(${lerp(0.3, 1, stain)}) translate(${-STAIN.cx} ${-STAIN.cy})`} />
            <path d={RIP.map(([x, y], i) => `${i ? "L" : "M"} ${sx(x)} ${y}`).join(" ") + " Z"} fill={Q.bgBottom} stroke={Q.damage} strokeWidth={0.15} opacity={rip} />
          </g>
        }
      />
      <Label top={1222} color={Q.backup} opacity={fade(t, fix, fix + 0.3) * (1 - fade(t, fixEnd + 0.4, fixEnd + 0.8))}>rebuilt from the backup</Label>
      <MessageChip text={chip} label="Message" broken={lostNow > 0.02 ? 1 : 0} ok={lostNow <= 0.02} />
    </AbsoluteFill>
  );
};
