import { AbsoluteFill, Easing } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { CameraRig } from "../../components/three/CameraRig";
import { StudioEnvironment } from "../../components/three/Environment";
import { Backdrop } from "../../components/effects/Backdrop";
import { Tag } from "../../components/typography/Tag";
import { lerp, ramp } from "../../engine/deterministic";
import { CameraView, CODES, Phone, Remote, bitAt } from "./parts";
import { P } from "./palette";
import { CUE } from "./timeline";
import { useScene } from "./util";

const V3 = (a: number[], b: number[], k: number) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)] as [number, number, number];

/** Scene 1 (0–12.45 s): the phone screen shows a flicker; the real remote looks dark. */
export const S1Hook: React.FC = () => {
  const { f, t, at, width, height } = useScene("s1-hook");
  const press = ramp(f, at(CUE.press) - 3, at(CUE.press) + 3);
  const holding = t >= CUE.press + 0.1;
  const flick = holding ? bitAt(CODES.power, t) : 0;
  // phone: in for the screen beat, out for "your own eyes", back in for the question
  const phoneIn = ramp(f, at(CUE.screen) - 12, at(CUE.screen) + 12, Easing.out(Easing.cubic)) * (1 - ramp(f, at(CUE.nowLook) - 6, at(CUE.nowLook) + 14)) + ramp(f, at(CUE.soWhat) - 4, at(CUE.soWhat) + 16, Easing.out(Easing.cubic));
  const eyes = ramp(f, at(CUE.nowLook), at(CUE.nowLook) + 24) * (1 - ramp(f, at(CUE.soWhat) - 4, at(CUE.soWhat) + 12));
  const intro = ramp(f, 0, at(CUE.screen), Easing.inOut(Easing.sin));

  // camera: orbit-in on the remote, settle wide for the phone, push in for "eyes"
  let cam = V3([2.6, 1.1, 6.2], [0.5, 1.0, 12.6], intro);
  let tgt = V3([0, -0.1, 0], [0, 0.5, 0], intro);
  cam = V3(cam, [0.35, 0.75, 4.2], eyes);
  tgt = V3(tgt, [0, 0.25, 0.8], eyes);

  return (
    <AbsoluteFill>
      <Backdrop top={P.bgTop} bottom={P.bgBottom} />
      <ThreeCanvas width={width} height={height}>
        <CameraRig position={cam} target={tgt} fov={42} />
        <StudioEnvironment intensity={0.45} />
        <ambientLight intensity={0.15} />
        <directionalLight position={[-4, 5, 6]} intensity={2.4} />
        <directionalLight position={[5, 1, -4]} intensity={1.6} color="#7a8cff" />
        <Remote press={press} pressed="power" position={[0, -0.4, 0]} rotation={[0.75, 0, 0.12]} scale={0.78} />
        <Phone position={[0.15, lerp(8.5, 2.3, phoneIn), 1.6]} rotation={[-0.05, -0.1, 0.03]} scale={0.72}>
          <CameraView glow={1} flicker={flick} />
        </Phone>
      </ThreeCanvas>
      <Tag top={250} opacity={eyes}>Your own eyes</Tag>
    </AbsoluteFill>
  );
};
