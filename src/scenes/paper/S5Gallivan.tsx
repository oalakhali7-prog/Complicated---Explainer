import { AbsoluteFill, Easing, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useMemo } from "react";
import * as THREE from "three";
import { CameraRig } from "../../components/three/CameraRig";
import { TextSprite } from "../../components/three/TextSprite";
import { ramp, lerp } from "../../engine/deterministic";
import { FONT_DISPLAY, FONT_TEXT } from "../../config/brand";
import { Counter } from "./Overlays";
import { P } from "./palette";
import { CUE } from "./timeline";

const T0 = 41.9;
const LEN = 1219; // m (4,000 ft), Guinness
const MARKS: [number, string][] = [[0, "0 m"], [250, "250 m"], [500, "500 m"], [LEN, "1.2 km"]];

const useGrid = () => useMemo(() => {
  const c = document.createElement("canvas"); c.width = c.height = 128;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#0c1322"; ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = "#1f2c46"; ctx.lineWidth = 2; ctx.strokeRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(400, 400); t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace;
  return t;
}, []);

/** Scene 5 (41.9–51.0 s): the 12-fold strip, laid out flat, runs off into the distance. */
export const S5Gallivan: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const t = T0 + f / fps;
  const F = (s: number) => Math.round((s - T0) * fps);
  const grid = useGrid();
  const unroll = ramp(f, F(47.6), F(50.4), Easing.inOut(Easing.cubic));
  const rise = ramp(f, F(46.8), F(51.0), Easing.inOut(Easing.cubic));
  const stripLen = lerp(3, LEN, unroll);
  const cam: [number, number, number] = [lerp(1.6, 14, rise), lerp(1.1, 45, rise), lerp(4.5, 60, rise)];
  const tgt: [number, number, number] = [0, 0, lerp(-6, -380, rise)];
  const name = ramp(f, F(CUE.britney) - 4, F(CUE.britney) + 8);
  const twelve = ramp(f, F(CUE.twelve) - 2, F(CUE.twelve) + 8, Easing.out(Easing.back(1.6)));
  const km = ramp(f, F(CUE.kilometer), F(CUE.kilometer) + 10);
  return (
    <AbsoluteFill>
      <ThreeCanvas width={width} height={height} camera={{ fov: 45, near: 0.05, far: 5000 }}>
        <CameraRig position={cam} target={tgt} fov={45} near={0.05} far={5000} />
        <color attach="background" args={["#070b15"]} />
        <fog attach="fog" args={["#070b15", 150, 2600]} />
        <ambientLight intensity={0.6} color="#a9b8dc" />
        <directionalLight position={[-3, 8, 5]} intensity={1.8} color="#fff1dc" />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, -1200]}><planeGeometry args={[6000, 6000]} /><meshStandardMaterial map={grid} roughness={1} /></mesh>
        {/* the strip (width exaggerated so it stays visible far away) */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -stripLen / 2]}><planeGeometry args={[lerp(0.9, 4, rise), stripLen]} /><meshStandardMaterial color="#f3ead8" emissive="#f3ead8" emissiveIntensity={0.35} roughness={0.9} /></mesh>
        {/* the roll it is unspooling from */}
        <mesh position={[0, 0.35, -stripLen]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.35 * (1 - unroll * 0.8) + 0.06, 0.35 * (1 - unroll * 0.8) + 0.06, 0.95, 32]} /><meshStandardMaterial color="#efe6d2" roughness={0.8} /></mesh>
        {MARKS.map(([z, label]) => (
          <group key={label} position={[2.2, 0, -z]} visible={z <= stripLen + 1}>
            <mesh position={[0, 1.2, 0]}><boxGeometry args={[0.12, 2.4, 0.12]} /><meshStandardMaterial color="#ffc857" emissive="#ffc857" emissiveIntensity={0.6} /></mesh>
            <TextSprite text={label} position={[0, 3.4 + z * 0.012, 0]} size={1.2 + z * 0.03} color="#ffc857" />
          </group>
        ))}
      </ThreeCanvas>
      <div style={{ position: "absolute", top: 190, width: "100%", textAlign: "center", opacity: name * (1 - twelve) }}>
        <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 84, color: P.text }}>Britney Gallivan</div>
        <div style={{ fontFamily: FONT_TEXT, fontWeight: 500, fontSize: 36, color: P.dim, marginTop: 6 }}>high school student · 2002</div>
      </div>
      <Counter label="folds in half" value="12" opacity={twelve} pop={0} />
      <div style={{ position: "absolute", top: 1110, width: "100%", textAlign: "center", opacity: km }}>
        <div style={{ display: "inline-block", fontFamily: FONT_TEXT, fontWeight: 600, fontSize: 38, color: P.text, background: "rgba(7,11,21,0.7)", padding: "10px 24px", borderRadius: 14 }}>one strip of tissue paper · about 1.2 km<br/><span style={{ fontSize: 26, color: "#93a0b4" }}>strip width exaggerated</span></div>
      </div>
    </AbsoluteFill>
  );
};
