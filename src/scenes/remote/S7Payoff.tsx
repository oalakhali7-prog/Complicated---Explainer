import { AbsoluteFill, Easing } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { CameraRig } from "../../components/three/CameraRig";
import { StudioEnvironment } from "../../components/three/Environment";
import { Backdrop } from "../../components/effects/Backdrop";
import { Tag } from "../../components/typography/Tag";
import { lerp, ramp } from "../../engine/deterministic";
import { CODES, Glow, IRRings, Remote, bitAt } from "./parts";
import { P } from "./palette";
import { CUE } from "./timeline";
import { useScene } from "./util";

// Same remote and pose as the hook's "your own eyes" shot.
const LED: [number, number, number] = [-0.16, 0.2, 0.95];

/** Scene 7 (57.15–64.17 s): it was shining the whole time. */
export const S7Payoff: React.FC = () => {
  const { f, t, at, width, height, len } = useScene("s7-payoff");
  const reveal = ramp(f, at(CUE.shining) - 10, at(CUE.shining) + 30, Easing.out(Easing.cubic));
  const back = ramp(f, 0, len, Easing.inOut(Easing.sin));
  const flick = 0.55 + 0.45 * bitAt(CODES.power, t);
  return (
    <AbsoluteFill>
      <Backdrop top={P.bgTop} bottom={P.bgBottom} />
      <ThreeCanvas width={width} height={height}>
        <CameraRig position={[lerp(0.35, 0.6, back), lerp(0.75, 1.2, back), lerp(4.2, 7.2, back)]} target={[0, lerp(0.25, 0.45, back), 0.6]} fov={42} />
        <StudioEnvironment intensity={0.45} />
        <ambientLight intensity={0.15} />
        <directionalLight position={[-4, 5, 6]} intensity={2.4} />
        <directionalLight position={[5, 1, -4]} intensity={1.6} color="#7a8cff" />
        <Remote press={1} pressed="power" position={[0, -0.4, 0]} rotation={[0.75, 0, 0.12]} scale={0.78} />
        <Glow position={LED} size={1.05 * reveal} opacity={reveal * flick * 0.85} />
        <IRRings from={LED} to={[LED[0] + 0.4, LED[1] + 2.6, LED[2] + 1.2]} t={t} code={CODES.power} start={CUE.shining} end={99} opacity={reveal * 0.8} travel={1.0} color={P.glow} />
      </ThreeCanvas>
      <Tag top={330} opacity={reveal}>Infrared, made visible for you</Tag>
    </AbsoluteFill>
  );
};
