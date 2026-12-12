import { AbsoluteFill } from "remotion";

export const Backdrop: React.FC<{ warm?: number; top?: string; bottom?: string }> = ({ warm = 0, top = "#141c26", bottom = "#07090c" }) => (
  <AbsoluteFill>
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 120% 70% at 50% 38%, ${top} 0%, ${bottom} 75%)` }} />
    {warm > 0 && <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 55% at 50% 42%, rgba(255,140,60,0.55) 0%, rgba(255,90,40,0) 70%)", opacity: warm }} />}
  </AbsoluteFill>
);

export const Vignette: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse 85% 75% at 50% 45%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.55) 100%)" }} />
);
