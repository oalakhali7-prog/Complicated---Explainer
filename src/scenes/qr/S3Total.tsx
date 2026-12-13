import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_DISPLAY, FONT_TEXT } from "../../config/brand";
import { lerp } from "../../engine/deterministic";
import { Bg, fade } from "./Frame";
import { Q } from "./theme";
import { startOf, W } from "./timeline";

const pop = (t: number, at: number) => interpolate(t, [at - 0.05, at + 0.3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.8)) });

const Tile: React.FC<{ x: number; y: number; s: number; value: string; kind: "msg" | "backup"; label?: string; glow?: number; dim?: number; size?: number }> = ({ x, y, s, value, kind, label, glow = 0, dim = 0, size = 210 }) => {
  const col = kind === "msg" ? Q.msg : Q.backup;
  return (
    <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, transform: `scale(${s})`, opacity: Math.min(1, s * 2) * (1 - 0.55 * dim) }}>
      <div style={{ width: "100%", height: "100%", borderRadius: 30, background: Q.paper, boxShadow: `0 22px 40px rgba(0,0,0,0.45), 0 0 ${60 * glow}px ${col}`, borderTop: `14px solid ${col}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: size * 0.56, color: Q.ink }}>{value}</div>
      {label && <div style={{ position: "absolute", top: size + 16, width: "100%", textAlign: "center", fontFamily: FONT_TEXT, fontWeight: 700, fontSize: 30, letterSpacing: 3, textTransform: "uppercase", color: col }}>{label}</div>}
    </div>
  );
};

export const S3Total: React.FC = () => {
  const { fps } = useVideoConfig();
  const t = (useCurrentFrame() + startOf("s3-total")) / fps;
  const four = W("four,"), two = W("two"), seven = W("seven."), thirteen = W("thirteen.");
  const cover = W("cover"), eq13 = W("thirteen", 2), m1 = W("minus"), f2 = W("four,", 2), m2 = W("minus", 2), s2 = W("seven.", 2), still = W("two", 3);
  const backup = W("backup."), rebuild = W("rebuild");

  const coverIn = interpolate(t, [cover + 0.1, cover + 0.55], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const coverOut = interpolate(t, [still, still + 0.4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.cubic) });
  const coverY = lerp(-400, 0, coverIn) + lerp(0, -40, coverOut);
  const isBackup = fade(t, backup - 0.1, backup + 0.4);
  const arrow = fade(t, rebuild - 0.1, rebuild + 0.6);
  const twoFlash = Math.max(0, 1 - Math.abs(t - (rebuild + 0.7)) / 0.6) + 0.6 * (1 - fade(t, still + 0.2, still + 1.4)) * fade(t, still, still + 0.2);
  const links = fade(t, thirteen - 0.2, thirteen + 0.4);

  const Y = 560, YT = 930;
  const eq = [
    { s: "13", at: eq13, c: Q.backup }, { s: "−", at: m1, c: Q.text }, { s: "4", at: f2, c: Q.text }, { s: "−", at: m2, c: Q.text },
    { s: "7", at: s2, c: Q.text }, { s: "=", at: s2 + 0.4, c: Q.text }, { s: "2", at: still + 0.05, c: Q.msg },
  ];
  return (
    <AbsoluteFill>
      <Bg glow={Q.backup} glowOpacity={0.14 * isBackup} />
      <div style={{ position: "absolute", top: 250, width: "100%", textAlign: "center", fontFamily: FONT_TEXT, fontWeight: 500, fontSize: 30, letterSpacing: 3, color: Q.dim, textTransform: "uppercase", opacity: fade(t, W("Say") - 0.1, W("three")) }}>three numbers + their total</div>
      {/* links from the three numbers down to the total */}
      <svg width={1080} height={1920} style={{ position: "absolute", opacity: links * (1 - 0.6 * isBackup) }}>
        {[250, 540, 830].map((x) => (
          <path key={x} d={`M ${x} ${Y + 120} C ${x} ${Y + 230}, 540 ${YT - 230}, 540 ${YT - 120}`} stroke={Q.dim} strokeWidth={4} fill="none" strokeDasharray="10 12" />
        ))}
      </svg>
      {/* empty slots wait for the numbers */}
      {[250, 540, 830].map((x, i) => (
        <div key={x} style={{ position: "absolute", left: x - 105, top: Y - 105, width: 210, height: 210, borderRadius: 30, border: `4px dashed ${Q.dim}`, opacity: 0.6 * fade(t, W("Say") - 0.1, W("three") + 0.2 + i * 0.12) * (1 - fade(t, [four, two, seven][i], [four, two, seven][i] + 0.2)) }} />
      ))}
      <Tile x={250} y={Y} s={pop(t, four)} value="4" kind="msg" dim={isBackup * 0.6} />
      <Tile x={540} y={Y} s={pop(t, two)} value="2" kind="msg" glow={twoFlash} />
      <Tile x={830} y={Y} s={pop(t, seven)} value="7" kind="msg" dim={isBackup * 0.6} />
      {/* the cover card over the 2 */}
      {coverIn > 0 && coverOut < 1 && (
        <div style={{ position: "absolute", left: 540 - 115, top: Y - 115 + coverY, width: 230, height: 230, borderRadius: 32, background: "#22314a", border: `4px solid ${Q.damage}`, opacity: 1 - coverOut, boxShadow: "0 30px 50px rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 130, color: Q.damage }}>?</div>
      )}
      <Tile x={540} y={YT} s={pop(t, thirteen)} value="13" kind="backup" label={isBackup > 0.5 ? "backup" : "total"} glow={isBackup} size={230} />
      {/* rebuild arrow: total → missing number */}
      <svg width={1080} height={1920} style={{ position: "absolute", opacity: arrow * (1 - fade(t, rebuild + 1.6, rebuild + 2.0)) }}>
        <defs><marker id="ah" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill={Q.backup} /></marker></defs>
        <path d={`M 690 ${YT - 40} C 760 ${YT - 200}, 700 ${Y + 200}, 640 ${Y + 120}`} stroke={Q.backup} strokeWidth={9} fill="none" markerEnd="url(#ah)" strokeDasharray={600} strokeDashoffset={600 * (1 - arrow)} strokeLinecap="round" />
      </svg>
      {/* the sum, written as it is spoken */}
      <div style={{ position: "absolute", top: 1150, width: "100%", display: "flex", justifyContent: "center", gap: 22, fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 92, opacity: 1 - fade(t, backup - 0.3, backup + 0.2) }}>
        {eq.map((e, i) => (
          <span key={i} style={{ color: e.c, opacity: fade(t, e.at - 0.05, e.at + 0.2), transform: `translateY(${(1 - fade(t, e.at - 0.05, e.at + 0.25)) * 20}px)` }}>{e.s}</span>
        ))}
      </div>
    </AbsoluteFill>
  );
};
