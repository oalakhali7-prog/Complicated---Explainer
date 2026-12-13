import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_DISPLAY, FONT_TEXT } from "../../config/brand";
import { wobble } from "../../engine/deterministic";
import { Bg, fade, MessageChip } from "./Frame";
import { QRGrid } from "./QRGrid";
import { isDark, TEXT } from "./qr";
import data from "./qrdata.json";
import { LOST_COUNT, LOST_FROM } from "./damage";
import { Q } from "./theme";
import { startOf, W } from "./timeline";

const TOTAL = data.codewords.data + data.codewords.backup; // 70 blocks
const SHARE = LOST_COUNT / TOTAL; // 0.314

export const S6Thirty: React.FC = () => {
  const { fps } = useVideoConfig();
  const t = (useCurrentFrame() + startOf("s6-thirty")) / fps;
  const a = W("thirty") - 0.25, b = W("lost,") + 0.2, back = W("comes") - 0.1;
  const lost = fade(t, a, b); // 0..1 of the 22 blocks removed, one block at a time
  const restored = fade(t, back, back + 0.4);
  const lostShare = lost * SHARE;
  const chip = TEXT.split("").map((ch, i) => (ch !== " " && ((i * 5) % 13) / 13 < lost * 0.45 * (1 - restored) ? "?" : ch)).join("");
  const meterIn = fade(t, W("strongest") - 0.2, W("strongest") + 0.3);
  return (
    <AbsoluteFill>
      <Bg glow={Q.backup} glowOpacity={0.18 * restored} />
      <QRGrid tiltX={wobble(t * 0.3, 7) * 2} tiltY={wobble(t * 0.3, 8) * 3}
        cell={(r, c) => {
          const k = data.cw[r][c] - LOST_FROM;
          if (k >= 0 && k < LOST_COUNT && lost * LOST_COUNT > k) return { fill: Q.hole, scale: 0.9 };
          return isDark(r, c) ? { fill: Q.ink } : null;
        }}
      />
      <MessageChip text={chip} label="Message" broken={lost > 0.02 && restored < 0.5 ? 1 : 0} ok={lost < 0.02 || restored > 0.5} />
      {/* meter: share of the code's blocks lost */}
      <div style={{ position: "absolute", top: 1212, left: 190, width: 700, opacity: meterIn }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: FONT_TEXT, fontWeight: 500, fontSize: 24, letterSpacing: 2, textTransform: "uppercase", color: Q.dim, marginBottom: 10 }}>
          <span>strongest setting</span><span style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 30, color: Q.damage, letterSpacing: 0 }}>{Math.round(lostShare * 100)}% lost</span>
        </div>
        <div style={{ position: "relative", height: 22, borderRadius: 11, background: "rgba(255,255,255,0.12)" }}>
          <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${lostShare * 100}%`, borderRadius: 11, background: Q.damage }} />
          <div style={{ position: "absolute", left: `${SHARE * 100}%`, top: -8, bottom: -8, width: 4, background: Q.text, opacity: 0.8 }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
