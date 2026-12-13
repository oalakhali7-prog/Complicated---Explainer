import { interpolate, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { Caption } from "../../engine/captions";
import { C, FONT_TEXT } from "../../config/brand";

const renderText = (t: string, accent: string) =>
  t.split(/(\*[^*]+\*)/).map((part, i) =>
    part.startsWith("*") ? (
      <span key={i} style={{ color: accent }}>{part.slice(1, -1)}</span>
    ) : (
      <span key={i}>{part}</span>
    ),
  );

export const Captions: React.FC<{ captions: Caption[]; accent?: string; backing?: boolean }> = ({ captions, accent = C.accent, backing = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const cap = captions.find((c) => t >= c.start - 0.05 && t < c.end);
  if (!cap) return null;
  const inF = (t - (cap.start - 0.05)) * fps;
  const outF = (cap.end - t) * fps;
  const o = Math.min(interpolate(inF, [0, 4], [0, 1], { extrapolateRight: "clamp" }), interpolate(outF, [0, 3], [0, 1], { extrapolateRight: "clamp" }));
  const y = interpolate(inF, [0, 6], [14, 0], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  return (
    <div style={{ position: "absolute", left: 90, right: 90, top: 1330, height: 260, display: "flex", alignItems: "flex-start", justifyContent: "center" }}>
      <div
        style={{
          fontFamily: FONT_TEXT, fontWeight: 700, fontSize: 62, lineHeight: 1.18, color: C.text, textAlign: "center",
          opacity: o, transform: `translateY(${y}px)`, textShadow: "0 3px 18px rgba(0,0,0,0.85), 0 1px 3px rgba(0,0,0,0.9)",
          letterSpacing: -0.5, textWrap: "balance" as never,
          ...(backing ? { background: "rgba(5,13,23,0.62)", padding: "14px 28px", borderRadius: 22, boxDecorationBreak: "clone" } : {}),
        }}
      >
        {renderText(cap.text, accent)}
      </div>
    </div>
  );
};
