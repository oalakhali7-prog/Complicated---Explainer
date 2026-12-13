import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { lerp } from "../../engine/deterministic";
import { Bg, fade, MessageChip } from "./Frame";
import { QRGrid } from "./QRGrid";
import { isDark, TEXT } from "./qr";
import { inLogo, LOGO } from "./damage";
import { Q } from "./theme";
import { startOf, W } from "./timeline";

export const S8Logo: React.FC = () => {
  const { fps } = useVideoConfig();
  const t = (useCurrentFrame() + startOf("s8-logo")) / fps;
  const drop = interpolate(t, [W("logo") - 0.25, W("logo") + 0.25], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.3, 0, 0.6, 1.35) });
  const fill = fade(t, W("backup", 3) - 0.1, W("hole.") + 0.2);
  const ok = fade(t, W("hole.") - 0.1, W("hole.") + 0.3);
  const { cx, cy, half } = LOGO;
  const s = lerp(1.8, 1, drop);
  return (
    <AbsoluteFill>
      <Bg glow={Q.backup} glowOpacity={0.16 * fill} />
      <QRGrid
        cell={(r, c) => (isDark(r, c) && !(drop > 0.95 && inLogo(c + 0.5, r + 0.5)) ? { fill: Q.ink } : null)}
        over={
          <g opacity={Math.min(1, drop * 3)} transform={`translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})`}>
            <rect x={cx - half - 0.6} y={cy - half - 0.6} width={2 * half + 1.2} height={2 * half + 1.2} rx={1.6} fill="none" stroke={Q.backup} strokeWidth={0.5} opacity={fill} style={{ filter: `drop-shadow(0 0 0.8px ${Q.backup})` }} />
            <rect x={cx - half} y={cy - half} width={2 * half} height={2 * half} rx={1.4} fill="#1d2a44" stroke={Q.paper} strokeWidth={0.35} />
            <circle cx={cx} cy={cy - 0.9} r={2.1} fill="none" stroke={Q.msg} strokeWidth={0.7} />
            <circle cx={cx} cy={cy - 0.9} r={0.7} fill={Q.msg} />
            <text x={cx} y={cy + 3.2} textAnchor="middle" fontFamily="'Space Grotesk'" fontWeight={700} fontSize={1.5} fill={Q.paper} letterSpacing={0.15}>LOGO</text>
          </g>
        }
      />
      <MessageChip text={TEXT} label="Scanned" opacity={ok} />
    </AbsoluteFill>
  );
};
