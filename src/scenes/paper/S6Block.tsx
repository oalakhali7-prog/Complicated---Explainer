import { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Easing, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { CameraRig } from "../../components/three/CameraRig";
import { StudioEnvironment } from "../../components/three/Environment";
import { TextSprite } from "../../components/three/TextSprite";
import { FONT_DISPLAY, FONT_TEXT } from "../../config/brand";
import { ramp, lerp, clamp01 } from "../../engine/deterministic";
import { SpaceBackdrop } from "./S1Hook";
import { P } from "./palette";
import { CUE } from "./timeline";

const START = 40.5;
// After 7 alternating folds of A4 (297 x 210 mm, 0.1 mm): 128 layers, about 19 x 26 x 13 mm. 1 unit = 10 mm.
const BX = 1.86, BY = 1.28, BZ = 2.63;

const useLayerTexture = () =>
  useMemo(() => {
    const c = document.createElement("canvas"); c.width = 64; c.height = 1024;
    const ctx = c.getContext("2d")!;
    for (let i = 0; i < 128; i++) {
      ctx.fillStyle = i % 2 ? "#e9dfc9" : "#f6eedd";
      ctx.fillRect(0, i * 8, 64, 8);
      ctx.fillStyle = "rgba(120,100,70,0.45)"; ctx.fillRect(0, i * 8 + 7, 64, 1);
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    return t;
  }, []);

const Dim: React.FC<{ from: [number, number, number]; to: [number, number, number]; label: string; at: [number, number, number]; o: number }> = ({ from, to, label, at, o }) => {
  const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to);
  const mid = a.clone().add(b).multiplyScalar(0.5);
  const len = a.distanceTo(b);
  const dir = b.clone().sub(a).normalize();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  return (
    <group>
      <mesh position={mid} quaternion={q}>
        <cylinderGeometry args={[0.018, 0.018, len * o, 8]} />
        <meshBasicMaterial color={P.gold} transparent opacity={o} />
      </mesh>
      <TextSprite text={label} color={P.gold} size={0.42} position={at} opacity={o} />
    </group>
  );
};

/** Scene 6 (40.5–48.1 s): after 7 folds, a stiff block almost as thick as it is wide. */
export const S6Block: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const t = START + f / fps;
  const tex = useLayerTexture();
  const mats = useMemo(() => {
    const side = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 });
    const topM = new THREE.MeshStandardMaterial({ color: P.paper, roughness: 0.8 });
    return [side, side, topM, topM, side, side];
  }, [tex]);
  const appear = ramp(f, 0, 16, Easing.out(Easing.back(1.4)));
  const dimO = ramp(f, Math.round((CUE.wide - START - 1.2) * fps), Math.round((CUE.wide - START - 0.6) * fps));
  // Failed bend attempt around "nothing left to bend".
  const tb = t - (CUE.bend - 0.9);
  const strain = tb > 0 ? Math.exp(-tb * 2.6) * Math.sin(tb * 18) * clamp01(tb * 6) : 0;
  const stiffO = clamp01((t - (CUE.bend - 0.6)) / 0.25);
  const ang = 0.7 + (f / fps) * 0.08;
  const dist = 12.5;
  return (
    <AbsoluteFill>
      <SpaceBackdrop />
      <ThreeCanvas width={width} height={height}>
        <CameraRig position={[Math.sin(ang) * dist, 3.6, Math.cos(ang) * dist]} target={[0, -0.9, 0]} fov={36} />
        <StudioEnvironment intensity={0.35} />
        <ambientLight intensity={0.25} />
        <directionalLight position={[-4, 7, 5]} intensity={2.1} color="#fff3dd" />
        <directionalLight position={[5, 2, -5]} intensity={0.8} color="#7f9cff" />
        <group scale={[appear, appear, appear]} rotation={[0, 0, strain * 0.06]}>
          <mesh material={mats} scale={[1 - Math.abs(strain) * 0.03, 1, 1]}>
            <boxGeometry args={[BX, BY, BZ]} />
          </mesh>
          <Dim from={[BX / 2 + 0.35, -BY / 2, BZ / 2]} to={[BX / 2 + 0.35, BY / 2, BZ / 2]} label="13 mm" at={[BX / 2 + 1.05, 0, BZ / 2]} o={dimO} />
          <Dim from={[-BX / 2, BY / 2 + 0.35, BZ / 2]} to={[BX / 2, BY / 2 + 0.35, BZ / 2]} label="19 mm" at={[0, BY / 2 + 0.8, BZ / 2]} o={dimO} />
        </group>
        <mesh position={[0, -BY / 2 - 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[3.2, 64]} />
          <meshBasicMaterial color="#000000" transparent opacity={0.28 * appear} />
        </mesh>
      </ThreeCanvas>
      <div style={{ position: "absolute", top: 240, width: "100%", textAlign: "center", opacity: ramp(f, 0, 12) }}>
        <div style={{ fontFamily: FONT_TEXT, fontWeight: 500, fontSize: 32, letterSpacing: 5, textTransform: "uppercase", color: P.dim }}>Fold 7</div>
        <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 96, color: P.text }}>128 layers</div>
      </div>
      <div style={{ position: "absolute", top: 1170, width: "100%", textAlign: "center", opacity: stiffO, transform: `scale(${lerp(1.25, 1, stiffO)})` }}>
        <span style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 64, color: P.coral, border: `4px solid ${P.coral}`, borderRadius: 14, padding: "4px 28px" }}>too stiff to fold</span>
      </div>
    </AbsoluteFill>
  );
};
