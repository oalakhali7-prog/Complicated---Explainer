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
import { WaveLine, wavePath } from "./waves";

/** Two sounds pressing against each other: noise from the left, the copy from the right, flat in between. */
export const S8Payoff: React.FC = () => {
  const { f, at, T, width, height } = useScene("s8-payoff");
  const orbit = ramp(f, 0, 200, Easing.inOut(Easing.sin));
  const eq = ramp(f, at(CUE.twoSounds) - 6, at(CUE.twoSounds) + 10);
  const draw = ramp(f, at(CUE.fighting) - 4, at(CUE.draw) + 8);
  const W = 1180, k = (2 * Math.PI) / 200;
  const press = 0.5 + 0.5 * Math.sin(T * 2.2);
  const meet = 540;
  const noise = (x: number) => (x < meet ? 45 * Math.sin(k * (x - 120 * T)) * Math.min(1, (meet - x) / 160) : 0);
  const copy = (x: number) => (x > meet ? -45 * Math.sin(k * (x + 120 * T)) * Math.min(1, (x - meet) / 160) : 0);
  const end = ramp(f, at(CUE.end) + 6, at(CUE.end) + 30);
  return (
    <AbsoluteFill>
      <Bg />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 45% 30% at ${lerp(22, 26, press)}% 46%, ${P.noise}55 0%, transparent 70%), radial-gradient(ellipse 45% 30% at ${lerp(78, 74, press)}% 46%, ${P.copy}55 0%, transparent 70%)` }} />
      <ThreeCanvas width={width} height={height}>
        <CameraRig position={[lerp(1.8, -1.2, orbit), lerp(0.0, 0.6, orbit), 15]} target={[0, -1.4, 0]} fov={42} />
        <StudioEnvironment intensity={0.7} />
        <ambientLight intensity={0.25} />
        <directionalLight position={[-6, 3, 4]} intensity={2.2} color={P.noise} />
        <directionalLight position={[6, 3, 4]} intensity={2.2} color={P.copy} />
        <directionalLight position={[0, 6, 6]} intensity={1.2} color="#e6ecff" />
        <Headphones glow={1} glowColor={P.copy} rotation={[0.1, -0.35 + 0.12 * orbit, 0]} />
      </ThreeCanvas>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g opacity={1 - end * 0.6}>
          <WaveLine d={wavePath(-50, meet, 1268, noise, 3)} color={P.noise} width={8} />
          <WaveLine d={wavePath(meet, W, 1268, copy, 3)} color={P.copy} width={8} />
          <line x1={meet - 150 * draw} x2={meet + 150 * draw} y1={1268} y2={1268} stroke={P.quiet} strokeWidth={9} strokeLinecap="round" opacity={draw} />
        </g>
      </svg>
      <div style={{ position: "absolute", top: 230, width: "100%", textAlign: "center", fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 80, lineHeight: 1.12, letterSpacing: -1, opacity: eq, transform: `translateY(${(1 - eq) * 20}px)` }}>
        <div><span style={{ color: P.noise }}>Noise</span> <span style={{ color: P.copy }}>+ flipped noise</span></div>
        <div style={{ color: P.quiet }}>= silence</div>
      </div>
    </AbsoluteFill>
  );
};
