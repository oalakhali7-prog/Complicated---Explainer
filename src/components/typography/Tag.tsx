import { C, FONT_TEXT } from "../../config/brand";

/** Small honest label, e.g. "Simplified model". */
export const Tag: React.FC<{ children: React.ReactNode; top: number; opacity?: number; color?: string }> = ({ children, top, opacity = 1, color = C.dim }) => (
  <div style={{ position: "absolute", top, width: "100%", textAlign: "center", opacity }}>
    <span style={{ fontFamily: FONT_TEXT, fontWeight: 500, fontSize: 30, color, letterSpacing: 2, textTransform: "uppercase", padding: "8px 18px", border: `1.5px solid ${color}55`, borderRadius: 40, background: "rgba(10,14,20,0.55)" }}>{children}</span>
  </div>
);
