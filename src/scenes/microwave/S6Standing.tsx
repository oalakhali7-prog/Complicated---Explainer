import { AbsoluteFill, Easing, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useMemo } from "react";
import * as THREE from "three";
import { CameraRig } from "../../components/three/CameraRig";
import { StudioEnvironment } from "../../components/three/Environment";
import { TextSprite } from "../../components/three/TextSprite";
import { Backdrop } from "../../components/effects/Backdrop";
import { Tag } from "../../components/typography/Tag";
import { C } from "../../config/brand";
import { lerp, ramp } from "../../engine/deterministic";
import { CUE } from "./timeline";

const CW = 4.4, CD = 3.8, CH = 2.6; // cavity size (schematic)

/** Schematic standing-wave intensity on the plane the food sits in. */
const usePatternTexture = () =>
  useMemo(() => {
    const N = 256, c = document.createElement("canvas"); c.width = c.height = N;
    const ctx = c.getContext("2d")!, img = ctx.createImageData(N, N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x = i / (N - 1), z = j / (N - 1);
      // two cavity modes mixed: |E|² ∝ sin²(mπx)·sin²(nπz) …
      const a = Math.sin(5 * Math.PI * x) * Math.sin(4 * Math.PI * z);
      const b = Math.sin(3 * Math.PI * x) * Math.sin(5 * Math.PI * z);
      const v = Math.min(1, (a * a * 0.7 + b * b * 0.45) * 1.25);
      const k = (j * N + i) * 4;
      const hot = v ** 1.6;
      img.data[k] = 255 * Math.min(1, 0.15 + hot * 1.1);
      img.data[k + 1] = 255 * (0.25 + hot * 0.45);
      img.data[k + 2] = 255 * (0.55 - hot * 0.45);
      img.data[k + 3] = 255 * (0.3 + 0.7 * hot);
    }
    ctx.putImageData(img, 0, 0);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }, []);

// A ray bouncing around the box (top view, in x–z), drawn progressively.
const BOUNCE: [number, number][] = [[-2.2, -0.6], [0.4, -1.9], [2.2, -0.3], [0.9, 1.9], [-2.2, 0.8], [-0.6, -1.9], [2.2, 1.1], [1.2, 1.9]];

/** Scene 6 (53.15–60.35 s): waves reflect, pile up into hot/cold spots; the plate turns. */
export const S6Standing: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const s0 = Math.round(53.15 * fps);
  const at = (sec: number) => Math.round(sec * fps) - s0;
  const t = f / fps;
  const tex = usePatternTexture();
  const crane = ramp(f, 0, at(CUE.hotCold) + 20, Easing.inOut(Easing.cubic));
  const ray = ramp(f, at(CUE.bounce), at(CUE.hotCold), Easing.linear);
  const pattern = ramp(f, at(CUE.hotCold) - 6, at(CUE.hotCold) + 16);
  const rayFade = 1 - ramp(f, at(CUE.hotCold) + 10, at(CUE.hotCold) + 30);
  const spin = ramp(f, at(CUE.plateTurns) - 10, at(CUE.plateTurns) + 20);
  // plate angle: integral of a speed that ramps up (computed in closed form)
  const tTurn = Math.max(0, t - (at(CUE.plateTurns) - 10) / fps);
  const plateAngle = 0.3 + Math.min(tTurn, 1) ** 2 * 0.6 + Math.max(0, tTurn - 1) * 1.2;

  const rayPts = useMemo(() => BOUNCE.map(([x, z]) => new THREE.Vector3(x, 0.6, z)), []);
  const total = rayPts.length - 1;
  const shown = ray * total;
  const segs = rayPts.slice(0, Math.ceil(shown) + 1).map((p, i, arr) => {
    if (i === arr.length - 1 && i > 0) { const k = shown - (i - 1); return rayPts[i - 1].clone().lerp(p, k); }
    return p;
  });
  const tube = useMemo(() => {
    if (segs.length < 2) return null;
    const path = new THREE.CurvePath<THREE.Vector3>();
    for (let i = 1; i < segs.length; i++) path.add(new THREE.LineCurve3(segs[i - 1], segs[i]));
    return new THREE.TubeGeometry(path, 24 * (segs.length - 1), 0.035, 8, false);
  }, [segs.map((p) => p.toArray().join()).join("|")]);

  const wall = <meshStandardMaterial color="#b8bec6" metalness={0.85} roughness={0.35} side={THREE.DoubleSide} />;
  return (
    <AbsoluteFill>
      <Backdrop top="#162433" warm={pattern * 0.3} />
      <ThreeCanvas width={width} height={height}>
        <CameraRig position={[0, lerp(5.2, 9.6, crane), lerp(8.5, 2.6, crane)]} target={[0, 0, 0.2]} fov={50} />
        <StudioEnvironment intensity={0.6} />
        <ambientLight intensity={0.25} />
        <directionalLight position={[-2, 8, 5]} intensity={1.8} />
        {/* cavity: floor, back and side walls (front and top cut away) */}
        <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[CW, CD]} /><meshStandardMaterial color="#d9d4c8" roughness={0.7} /></mesh>
        <mesh position={[0, CH / 2, -CD / 2]}><planeGeometry args={[CW, CH]} />{wall}</mesh>
        <mesh position={[-CW / 2, CH / 2, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[CD, CH]} />{wall}</mesh>
        <mesh position={[CW / 2, CH / 2, 0]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[CD, CH]} />{wall}</mesh>
        {/* turntable with a plate of food */}
        <group position={[0, 0.06, 0]} rotation={[0, plateAngle, 0]}>
          <mesh><cylinderGeometry args={[1.5, 1.5, 0.05, 72]} /><meshStandardMaterial color="#e6f0f4" transparent opacity={0.6} roughness={0.08} /></mesh>
          <mesh position={[0, 0.07, 0]}><cylinderGeometry args={[1.05, 0.95, 0.08, 64]} /><meshStandardMaterial color="#f4f1ea" roughness={0.3} /></mesh>
          <mesh position={[0.15, 0.14, 0.05]} scale={[1, 0.18, 0.8]}><sphereGeometry args={[0.72, 48, 24]} /><meshStandardMaterial color="#c86b3c" roughness={0.6} /></mesh>
          <mesh position={[-0.45, 0.14, -0.35]} scale={[1, 0.25, 1]}><sphereGeometry args={[0.32, 32, 16]} /><meshStandardMaterial color="#6a994e" roughness={0.6} /></mesh>
        </group>
        {/* standing-wave pattern at food height */}
        <mesh position={[0, 0.45, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[CW - 0.05, CD - 0.05]} />
          <meshBasicMaterial map={tex} transparent opacity={0.85 * pattern} depthWrite={false} toneMapped={false} />
        </mesh>
        {tube && <mesh geometry={tube}><meshBasicMaterial color="#4cc9f0" transparent opacity={0.95 * rayFade} toneMapped={false} /></mesh>}
        {segs.length > 1 && <mesh position={segs[segs.length - 1]}><sphereGeometry args={[0.09, 16, 12]} /><meshBasicMaterial color="#bdefff" transparent opacity={rayFade} /></mesh>}
        <TextSprite text="hot" color={C.heat1} size={0.42} position={[-1.32, 1.0, -1.42]} opacity={pattern} />
        <TextSprite text="cold" color={C.field} size={0.42} position={[1.76, 1.0, 1.42]} opacity={pattern} />
      </ThreeCanvas>
      <Tag top={250} opacity={pattern}>Schematic pattern</Tag>
      <div style={{ position: "absolute", top: 330, width: "100%", textAlign: "center", fontFamily: "'Space Grotesk'", fontWeight: 700, fontSize: 56, color: C.text, opacity: spin }}>
        The turntable moves food <br />through the hot spots
      </div>
    </AbsoluteFill>
  );
};
