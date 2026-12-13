import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_DISPLAY } from "../../config/brand";
import { Bg, fade, Label } from "./Frame";
import { QRGrid } from "./QRGrid";
import { isDark, isFinder, N } from "./qr";
import { Q } from "./theme";
import { startOf, W } from "./timeline";

const FINDERS: [number, number][] = [[0, 0], [N - 7, 0], [0, N - 7]]; // [x, y] of each 7×7 corner square

export const S7Corners: React.FC = () => {
  const { fps } = useVideoConfig();
  const t = (useCurrentFrame() + startOf("s7-corners")) / fps;
  const leave = W("Leave"), they = W("They"), which = W("which"), up = W("up", 2);
  const dim = fade(t, leave - 0.2, leave + 0.5);
  // the code turns sideways, the phone finds the three squares, then turns it upright
  const turn = interpolate(t, [leave + 0.9, they - 0.15], [0, 90], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) })
    - interpolate(t, [which - 0.1, up + 0.3], [0, 90], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  const found = (i: number) => fade(t, they + 0.1 + i * 0.3, they + 0.25 + i * 0.3);
  const arrow = fade(t, up - 0.05, up + 0.3);
  return (
    <AbsoluteFill>
      <Bg glow={Q.msg} glowOpacity={0.1 * dim} />
      <QRGrid rotate={turn}
        cell={(r, c) => {
          const f = isFinder(r, c);
          if (!isDark(r, c)) return null;
          return { fill: Q.ink, opacity: f ? 1 : 1 - 0.78 * dim };
        }}
        over={
          <g>
            {FINDERS.map(([x, y], i) => (
              <g key={i}>
                <rect x={x - 0.6} y={y - 0.6} width={8.2} height={8.2} rx={1} fill="none" stroke={Q.msg} strokeWidth={0.35} opacity={dim} />
                {/* scanner lock-on */}
                <rect x={x - 1.3} y={y - 1.3} width={9.6} height={9.6} rx={1.4} fill="none" stroke={Q.backup} strokeWidth={0.45} strokeDasharray="2.6 1.6" opacity={found(i) * (1 - fade(t, up + 0.8, up + 1.2))} transform={`rotate(${(1 - found(i)) * 30} ${x + 3.5} ${y + 3.5})`} />
              </g>
            ))}
          </g>
        }
      />
      <Label top={1222} color={Q.msg} opacity={dim * (1 - fade(t, they - 0.3, they))}>keep these clear</Label>
      <div style={{ position: "absolute", top: 228, width: "100%", textAlign: "center", opacity: arrow, transform: `translateY(${(1 - arrow) * 24}px)`, fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 60, color: Q.backup }}>↑ UP</div>
    </AbsoluteFill>
  );
};
