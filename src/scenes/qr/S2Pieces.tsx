import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { seeded, wobble } from "../../engine/deterministic";
import { Bg, fade, Label, MessageChip } from "./Frame";
import { QRGrid } from "./QRGrid";
import { isDark, isFinder, N, roleOf, TEXT } from "./qr";
import { Q } from "./theme";
import { startOf, W } from "./timeline";

// Squares that go missing at "Lose some": seeded, message/backup squares only.
const rnd = seeded(11);
const LOST = new Map<number, number>(); // key → order 0..1
while (LOST.size < 46) {
  const r = Math.floor(rnd() * N), c = Math.floor(rnd() * N);
  if ("DE".includes(roleOf(r, c))) LOST.set(r * N + c, LOST.size / 46);
}
// Which letters of the chip turn to "?" (seeded, spaces stay).
const rl = seeded(5);
const LETTER_ORDER = TEXT.split("").map((ch) => (ch === " " ? 2 : rl()));

export const S2Pieces: React.FC = () => {
  const { fps } = useVideoConfig();
  const t = (useCurrentFrame() + startOf("s2-pieces")) / fps;
  const sweepA = W("Each"), sweepB = W("message.", 2);
  const lose = W("Lose"), brk = W("break.");
  const lost = fade(t, lose + 0.1, brk + 0.2);
  const broken = fade(t, brk - 0.05, brk + 0.1);
  const chipText = TEXT.split("").map((ch, i) => (LETTER_ORDER[i] < lost * 0.55 ? "?" : ch)).join("");
  const shake = broken * (1 - fade(t, brk + 0.1, brk + 0.6)) * Math.sin(t * 70) * 10;

  return (
    <AbsoluteFill>
      <Bg glow={Q.damage} glowOpacity={0.16 * broken} />
      <QRGrid tiltX={wobble(t * 0.3, 1) * 2} tiltY={wobble(t * 0.3, 2) * 3}
        cell={(r, c) => {
          const key = r * N + c;
          const o = LOST.get(key);
          const gone = o !== undefined && lost > o;
          if (gone) return { fill: Q.hole, scale: 0.86 };
          // amber sweep left → right: each square lights up as a piece of the message
          const sweepT = sweepA + 0.15 + (c / N) * (sweepB - sweepA - 0.3);
          const lit = isFinder(r, c) || !"DER".includes(roleOf(r, c)) ? 0 : Math.max(0, 1 - Math.abs(t - sweepT) / 0.55);
          if (lit > 0.02) return { fill: isDark(r, c) ? "#c9821c" : Q.msg, opacity: isDark(r, c) ? 1 : lit * 0.55, scale: 1 - 0.12 * lit };
          return isDark(r, c) ? { fill: Q.ink } : null;
        }}
      />
      <Label top={1222} color={Q.msg} opacity={fade(t, sweepA + 0.2, sweepA + 0.6) * (1 - fade(t, lose - 0.2, lose + 0.2))}>1 square = 1 tiny piece</Label>
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${shake}px)` }}>
        <MessageChip text={chipText} label="Message" broken={broken} ok={lost < 0.01} />
      </div>
    </AbsoluteFill>
  );
};
