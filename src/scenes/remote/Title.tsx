import { FONT_DISPLAY } from "../../config/brand";
import { P } from "./palette";

export const Title: React.FC<{ children: React.ReactNode; top?: number; opacity?: number; size?: number }> = ({ children, top = 230, opacity = 1, size = 64 }) => (
  <div style={{ position: "absolute", top, width: "100%", textAlign: "center", fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: size, color: P.text, opacity, lineHeight: 1.12, textShadow: "0 3px 18px rgba(0,0,0,0.7)" }}>
    {children}
  </div>
);
