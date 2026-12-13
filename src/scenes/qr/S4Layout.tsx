import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_TEXT } from "../../config/brand";
import { wobble } from "../../engine/deterministic";
import { Bg, fade, Label } from "./Frame";
import { QRGrid } from "./QRGrid";
import { N } from "./qr";
import { roleCell } from "./roles";
import { Q } from "./theme";
import { startOf, W } from "./timeline";

export const Legend: React.FC<{ msg: number; backup: number; top?: number }> = ({ msg, backup, top = 230 }) => (
  <div style={{ position: "absolute", top, width: "100%", display: "flex", justifyContent: "center", gap: 26, fontFamily: FONT_TEXT, fontWeight: 700, fontSize: 34 }}>
    {[{ c: Q.msg, t: "your message", o: msg }, { c: Q.backup, t: "backup", o: backup }].map((x) => (
      <div key={x.t} style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 24px", borderRadius: 40, background: "rgba(10,16,28,0.75)", border: `2px solid ${x.c}66`, color: Q.text, opacity: x.o, transform: `translateY(${(1 - x.o) * 16}px)` }}>
        <span style={{ width: 26, height: 26, borderRadius: 6, background: x.c }} />{x.t}
      </div>
    ))}
  </div>
);

export const S4Layout: React.FC = () => {
  const { fps } = useVideoConfig();
  const t = (useCurrentFrame() + startOf("s4-layout")) / fps;
  const msg = fade(t, W("Along") - 0.1, W("Along") + 0.5);
  const bA = W("backup", 2) - 0.2, spread = W("spread");
  const zoom = 1 + 0.03 * fade(t, 32.6, 40.6);
  return (
    <AbsoluteFill>
      <Bg glow={Q.backup} glowOpacity={0.12 * fade(t, bA, spread)} />
      <QRGrid scale={zoom} tiltX={wobble(t * 0.3, 3) * 2} tiltY={wobble(t * 0.3, 4) * 3}
        cell={(r, c) => {
          // backup sweeps in from the right edge of its area to the left: "spread across the whole square"
          const at = bA + ((N - 1 - c) / N) * (spread + 0.9 - bA);
          return roleCell(r, c, msg, fade(t, at, at + 0.35));
        }}
      />
      <Legend msg={msg} backup={fade(t, bA, bA + 0.4)} />
      <Label top={1222} opacity={fade(t, spread, spread + 0.4)}>the real layout of this code</Label>
    </AbsoluteFill>
  );
};
