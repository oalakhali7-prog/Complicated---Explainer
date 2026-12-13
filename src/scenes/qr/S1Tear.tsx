import { useMemo } from "react";
import { AbsoluteFill, Easing, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { CameraRig } from "../../components/three/CameraRig";
import { StudioEnvironment } from "../../components/three/Environment";
import { TextSprite } from "../../components/three/TextSprite";
import { lerp, ramp } from "../../engine/deterministic";
import { Bg, Check, fade, MessageChip, Viewfinder } from "./Frame";
import { moduleToWorld, QRCard3D } from "./QRCard3D";
import { TEAR } from "./damage";
import { TEXT } from "./qr";
import { Q } from "./theme";
import { startOf, W } from "./timeline";

/** Face-on camera that puts the card exactly where the 2D grid sits (centre y = 800 px, 777 px wide). */
export const FACE_ON = { pos: [0, -0.762, 14.5] as [number, number, number], target: [0, -0.762, 0] as [number, number, number], fov: 35 };

const DashedOutline: React.FC<{ opacity: number }> = ({ opacity }) => {
  const line = useMemo(() => {
    const g = new THREE.BufferGeometry().setFromPoints(TEAR.map(([x, y]) => new THREE.Vector3(...moduleToWorld(Math.min(x, 33), Math.min(y, 33)))));
    const l = new THREE.LineLoop(g, new THREE.LineDashedMaterial({ color: Q.damage, dashSize: 0.09, gapSize: 0.06, transparent: true }));
    l.computeLineDistances();
    return l;
  }, []);
  (line.material as THREE.LineDashedMaterial).opacity = opacity;
  return <primitive object={line} />;
};

export const S1Tear: React.FC = () => {
  const { fps, width, height } = useVideoConfig();
  const f = useCurrentFrame() + startOf("s1-tear");
  const t = f / fps;

  // camera: low three-quarter angle → face-on
  const p = ramp(f, 0, Math.round(8.2 * fps), Easing.inOut(Easing.cubic));
  const cam: [number, number, number] = [lerp(2.4, FACE_ON.pos[0], p), lerp(-3.6, FACE_ON.pos[1], p), lerp(15.5, FACE_ON.pos[2], p)];
  const tgt: [number, number, number] = [lerp(0.25, 0, p), lerp(-0.35, FACE_ON.target[1], p), 0];
  const cardRot: [number, number, number] = [lerp(-0.18, 0, p), lerp(-0.32, 0, p), lerp(0.05, 0, p)];

  // tear: lift, peel, fall away
  const tear = ramp(f, Math.round(0.35 * fps), Math.round(2.3 * fps), Easing.in(Easing.quad));
  const lift = ramp(f, Math.round(0.35 * fps), Math.round(0.75 * fps), Easing.out(Easing.cubic));
  const corner = {
    pos: [0.12 * lift + 2.6 * tear, -0.08 * lift - 6.5 * tear * tear, 0.35 * lift + 1.2 * tear] as [number, number, number],
    rot: [0.5 * lift + 2.2 * tear, -0.6 * lift - 1.4 * tear, -0.25 * lift - 1.5 * tear] as [number, number, number],
  };

  const vfIn = fade(t, W("Point") - 0.1, W("Point") + 0.3) * (1 - fade(t, W("How") + 0.2, W("How") + 0.7));
  const ok = fade(t, W("works.") - 0.05, W("works.") + 0.25);
  const outline = fade(t, W("missing") - 0.2, W("missing") + 0.4);
  const qm = ramp(f, Math.round((W("missing") + 0.1) * fps), Math.round((W("missing") + 0.6) * fps), Easing.out(Easing.back(2)));

  return (
    <AbsoluteFill>
      <Bg glow={Q.backup} glowOpacity={0.18 * ok} />
      <ThreeCanvas width={width} height={height}>
        <CameraRig position={cam} target={tgt} fov={FACE_ON.fov} />
        <StudioEnvironment intensity={0.35} />
        <ambientLight intensity={0.35} />
        <directionalLight position={[-3, 4, 6]} intensity={2.1} color="#fff1dc" />
        <directionalLight position={[4, -2, -3]} intensity={1.4} color="#7fb8ff" />
        <group rotation={cardRot}>
          <QRCard3D torn corner={corner} />
          <DashedOutline opacity={outline} />
          {qm > 0 && <TextSprite text="?" color={Q.damage} size={0.95 * qm} position={moduleToWorld(28.2, 28.2)} />}
        </group>
      </ThreeCanvas>
      <Viewfinder x={115} y={378} w={850} h={850} opacity={vfIn} color={ok > 0.5 ? Q.backup : "#ffffff"} />
      {ok > 0 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 740, display: "flex", justifyContent: "center", opacity: ok * (1 - fade(t, W("How") + 0.2, W("How") + 0.7)) }}>
          <div style={{ transform: `scale(${lerp(0.6, 1, ok)})` }}><Check size={150} draw={ok} /></div>
        </div>
      )}
      <MessageChip text={TEXT} opacity={ok} label="Scanned" />
    </AbsoluteFill>
  );
};
