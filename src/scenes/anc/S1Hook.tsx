import { AbsoluteFill, Easing } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { CameraRig } from "../../components/three/CameraRig";
import { StudioEnvironment } from "../../components/three/Environment";
import { Headphones } from "../../components/three/Headphones";
import { lerp, ramp } from "../../engine/deterministic";
import { Bg } from "./Bg";
import { P } from "./palette";
import { CUE } from "./timeline";
import { useScene } from "./useScene";

const CX = 540, CY = 900;

/** Noise rings closing in on the headphones; cyan rings answer from the cups. */
export const Rings: React.FC<{ T: number; anti: number; count?: number; rMax?: number; rMin?: number }> = ({ T, anti, count = 6, rMax = 760, rMin = 330 }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    {Array.from({ length: count }, (_, i) => {
      const ph = ((T * 0.55 + i / count) % 1 + 1) % 1; // 0 → 1 travelling inward
      const r = lerp(rMax, rMin, ph);
      const o = Math.sin(Math.PI * ph) * (1 - 0.75 * anti);
      return <circle key={`n${i}`} cx={CX} cy={CY} r={r} fill="none" stroke={P.noise} strokeWidth={10 - 5 * ph} opacity={o * 0.8} />;
    })}
    {Array.from({ length: 4 }, (_, i) => {
      const ph = ((T * 0.55 + i / 4 + 0.1) % 1 + 1) % 1; // outward
      const r = lerp(rMin - 40, rMin + 170, ph);
      const o = Math.sin(Math.PI * ph) * anti;
      return <circle key={`c${i}`} cx={CX} cy={CY} r={r} fill="none" stroke={P.copy} strokeWidth={7} opacity={o * 0.75} />;
    })}
  </svg>
);

export const S1Hook: React.FC = () => {
  const { f, at, T, width, height } = useScene("s1-hook");
  const push = ramp(f, 0, 158, Easing.out(Easing.cubic));
  const anti = ramp(f, at(CUE.noise) - 4, at(CUE.noise) + 14);
  const w1 = ramp(f, at(0.35), at(0.35) + 12);
  const w2 = ramp(f, at(CUE.noise) - 2, at(CUE.noise) + 10, Easing.out(Easing.back(2)));
  const w3 = ramp(f, at(CUE.silence) - 2, at(CUE.silence) + 12, Easing.out(Easing.back(2)));
  const word = (t: string, c: string, o: number) => (
    <span style={{ color: c, opacity: o, display: "inline-block", transform: `translateY(${(1 - o) * 24}px) scale(${lerp(1.15, 1, o)})` }}>{t}</span>
  );
  return (
    <AbsoluteFill>
      <Bg tintOpacity={0.6 * (1 - anti * 0.6)} />
      <Rings T={T} anti={anti} />
      <ThreeCanvas width={width} height={height}>
        <CameraRig position={[lerp(-3.4, -1.8, push), lerp(1.2, 0.2, push), lerp(15.5, 13.5, push)]} target={[0, -0.82, 0]} fov={42} />
        <StudioEnvironment intensity={0.7} />
        <ambientLight intensity={0.25} />
        <directionalLight position={[-5, 6, 6]} intensity={2.2} color="#e6ecff" />
        <directionalLight position={[6, 1, -5]} intensity={2.4} color={P.noise} />
        <directionalLight position={[4, -3, 4]} intensity={0.8} color={P.copy} />
        <Headphones glow={anti} glowColor={P.copy} rotation={[0.08, 0.55 + 0.08 * Math.sin(T * 0.6), 0]} />
      </ThreeCanvas>
      <div style={{ position: "absolute", top: 230, width: "100%", textAlign: "center", fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 92, letterSpacing: -1, lineHeight: 1.1 }}>
        <div>{word("Noise", P.noise, w1)} {word("+ noise", P.copy, w2)}</div>
        <div>{word("= silence?", P.quiet, w3)}</div>
      </div>
    </AbsoluteFill>
  );
};
