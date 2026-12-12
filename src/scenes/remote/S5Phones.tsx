import { AbsoluteFill, Easing } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { CameraRig } from "../../components/three/CameraRig";
import { StudioEnvironment } from "../../components/three/Environment";
import { Backdrop } from "../../components/effects/Backdrop";
import { Tag } from "../../components/typography/Tag";
import { FONT_DISPLAY, FONT_TEXT } from "../../config/brand";
import { lerp, ramp } from "../../engine/deterministic";
import { CameraView, CODES, Phone, bitAt } from "./parts";
import { P } from "./palette";
import { CUE } from "./timeline";
import { useScene } from "./util";

/** Scene 5 (47.85–51.5 s): back camera (often filtered) vs selfie camera. */
export const S5Phones: React.FC = () => {
  const { f, t, at, width, height } = useScene("s5-phones");
  const back = ramp(f, 0, 14, Easing.out(Easing.cubic));
  const selfie = ramp(f, at(CUE.selfie) - 8, at(CUE.selfie) + 8, Easing.out(Easing.cubic));
  const flick = bitAt(CODES.power, t);
  return (
    <AbsoluteFill>
      <Backdrop top={P.bgTop} bottom={P.bgBottom} />
      <ThreeCanvas width={width} height={height}>
        <CameraRig position={[0, 1.1, 14]} target={[0, 1.2, 0]} fov={42} />
        <StudioEnvironment intensity={0.45} />
        <ambientLight intensity={0.2} />
        <directionalLight position={[-4, 5, 6]} intensity={2.2} />
        <Phone position={[-1.3, lerp(-8, 1.3, back), 0]} rotation={[0, 0.12, 0]} scale={0.95}>
          <CameraView glow={0.12} flicker={flick} />
        </Phone>
        <Phone position={[1.3, lerp(-8, 1.3, selfie), 0]} rotation={[0, -0.12, 0]} scale={0.95}>
          <CameraView glow={1} flicker={flick} />
        </Phone>
      </ThreeCanvas>
      <Head x={540 - 265} o={back} title="Back camera" sub="strong filter" />
      <Head x={540 + 265} o={selfie} title="Selfie camera" sub="often weaker filter" accent />
      <Tag top={405} opacity={back}>Depends on the phone</Tag>
    </AbsoluteFill>
  );
};

const Head: React.FC<{ x: number; o: number; title: string; sub: string; accent?: boolean }> = ({ x, o, title, sub, accent }) => (
  <div style={{ position: "absolute", left: x - 240, width: 480, top: 250, textAlign: "center", opacity: o }}>
    <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 50, color: accent ? P.accent : P.text }}>{title}</div>
    <div style={{ fontFamily: FONT_TEXT, fontWeight: 500, fontSize: 32, color: P.dim, marginTop: 4 }}>{sub}</div>
  </div>
);
