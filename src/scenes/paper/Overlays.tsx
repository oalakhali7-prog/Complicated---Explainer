import { P } from "./palette";
import { FONT_DISPLAY, FONT_TEXT } from "../../config/brand";

export const Counter: React.FC<{ label: string; value: string; top?: number; opacity?: number; color?: string; pop?: number }> = ({ label, value, top = 210, opacity = 1, color = P.gold, pop = 0 }) => (
  <div style={{ position: "absolute", top, width: "100%", textAlign: "center", opacity }}>
    <div style={{ fontFamily: FONT_TEXT, fontWeight: 500, fontSize: 34, color: P.dim, letterSpacing: 6, textTransform: "uppercase" }}>{label}</div>
    <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 150, lineHeight: 1.0, color, transform: `scale(${1 + 0.12 * pop})`, textShadow: "0 6px 30px rgba(0,0,0,0.6)" }}>{value}</div>
  </div>
);

export const Note: React.FC<{ children: React.ReactNode; top: number; opacity?: number; color?: string; size?: number }> = ({ children, top, opacity = 1, color = P.dim, size = 28 }) => (
  <div style={{ position: "absolute", top, width: "100%", textAlign: "center", opacity, fontFamily: FONT_TEXT, fontWeight: 500, fontSize: size, color, letterSpacing: 1 }}>{children}</div>
);

export const Pill: React.FC<{ children: React.ReactNode; color: string; opacity?: number; scale?: number }> = ({ children, color, opacity = 1, scale = 1 }) => (
  <span style={{ display: "inline-block", opacity, transform: `scale(${scale})`, fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 48, color, letterSpacing: 6, border: `4px solid ${color}`, padding: "4px 22px 4px 28px", borderRadius: 12, background: "rgba(7,11,21,0.55)" }}>{children}</span>
);

/** Pop value 0..1..0 shortly after a frame. */
export const popAt = (f: number, at: number, len = 8) => (f >= at && f < at + len ? Math.sin(((f - at) / len) * Math.PI) : 0);
