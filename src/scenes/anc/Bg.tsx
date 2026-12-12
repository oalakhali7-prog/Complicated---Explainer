import { AbsoluteFill } from "remotion";
import { P } from "./palette";

export const Bg: React.FC<{ tint?: string; tintOpacity?: number }> = ({ tint = P.noise, tintOpacity = 0 }) => (
  <AbsoluteFill>
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 120% 70% at 50% 36%, ${P.bgTop} 0%, ${P.bgBottom} 78%)` }} />
    {tintOpacity > 0 && <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 45% at 50% 35%, ${tint}55 0%, ${tint}00 70%)`, opacity: tintOpacity }} />}
    {/* faint grid, gives the diagrams a measured feel */}
    <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)", backgroundSize: "60px 60px" }} />
  </AbsoluteFill>
);

export const Title: React.FC<{ text: string; top?: number; opacity?: number; color?: string; size?: number }> = ({ text, top = 200, opacity = 1, color = P.quiet, size = 56 }) => (
  <div style={{ position: "absolute", top, width: "100%", textAlign: "center", fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: size, color, opacity, transform: `translateY(${(1 - opacity) * 16}px)`, letterSpacing: -0.5 }}>{text}</div>
);
