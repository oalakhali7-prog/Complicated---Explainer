import { AbsoluteFill, interpolate } from "remotion";
import { FONT_DISPLAY, FONT_TEXT } from "../../config/brand";
import { Q } from "./theme";

export const Bg: React.FC<{ glow?: string; glowOpacity?: number }> = ({ glow = Q.msg, glowOpacity = 0.0 }) => (
  <AbsoluteFill>
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 120% 70% at 50% 40%, ${Q.bgTop} 0%, ${Q.bgBottom} 78%)` }} />
    {glowOpacity > 0 && <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 40% at 50% 42%, ${glow} 0%, rgba(0,0,0,0) 70%)`, opacity: glowOpacity }} />}
  </AbsoluteFill>
);

/** Decoded-message chip at the top of the frame. `text` may contain "?" for lost letters. */
export const MessageChip: React.FC<{ text: string; opacity?: number; ok?: boolean; broken?: number; label?: string }> = ({ text, opacity = 1, ok = true, broken = 0, label = "Message" }) => (
  <div style={{ position: "absolute", top: 210, width: "100%", display: "flex", justifyContent: "center", opacity }}>
    <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "16px 30px", borderRadius: 22, background: "rgba(10,16,28,0.78)", border: `2px solid ${broken > 0.5 ? Q.damage : ok ? Q.backup : Q.dim}66`, boxShadow: "0 10px 40px rgba(0,0,0,0.35)" }}>
      <span style={{ fontFamily: FONT_TEXT, fontWeight: 500, fontSize: 24, letterSpacing: 2, textTransform: "uppercase", color: Q.dim }}>{label}</span>
      <span style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 34, color: Q.text, letterSpacing: 0.5, whiteSpace: "nowrap" }}>
        {text.split("").map((ch, i) => <span key={i} style={{ color: ch === "?" ? Q.damage : undefined }}>{ch}</span>)}
      </span>
      {ok && broken < 0.5 && <Check size={38} />}
    </div>
  </div>
);

export const Check: React.FC<{ size?: number; color?: string; draw?: number }> = ({ size = 40, color = Q.backup, draw = 1 }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <circle cx="20" cy="20" r="18" fill={color} opacity={0.18} />
    <path d="M11 21 L17.5 27.5 L29.5 13.5" fill="none" stroke={color} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={30} strokeDashoffset={30 * (1 - draw)} />
  </svg>
);

/** Small honest label. */
export const Label: React.FC<{ children: React.ReactNode; top: number; color?: string; opacity?: number }> = ({ children, top, color = Q.dim, opacity = 1 }) => (
  <div style={{ position: "absolute", top, width: "100%", textAlign: "center", opacity }}>
    <span style={{ fontFamily: FONT_TEXT, fontWeight: 500, fontSize: 28, color, letterSpacing: 2, textTransform: "uppercase", padding: "8px 18px", border: `1.5px solid ${color}55`, borderRadius: 40, background: "rgba(10,14,20,0.55)" }}>{children}</span>
  </div>
);

/** Phone viewfinder corners around a screen rectangle. */
export const Viewfinder: React.FC<{ x: number; y: number; w: number; h: number; opacity: number; color?: string; arm?: number }> = ({ x, y, w, h, opacity, color = "#ffffff", arm = 70 }) => {
  const s = { position: "absolute" as const, width: arm, height: arm, borderColor: color, borderStyle: "solid", opacity };
  return (
    <>
      <div style={{ ...s, left: x, top: y, borderWidth: "8px 0 0 8px", borderTopLeftRadius: 26 }} />
      <div style={{ ...s, left: x + w - arm, top: y, borderWidth: "8px 8px 0 0", borderTopRightRadius: 26 }} />
      <div style={{ ...s, left: x, top: y + h - arm, borderWidth: "0 0 8px 8px", borderBottomLeftRadius: 26 }} />
      <div style={{ ...s, left: x + w - arm, top: y + h - arm, borderWidth: "0 8px 8px 0", borderBottomRightRadius: 26 }} />
    </>
  );
};

export const fade = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
