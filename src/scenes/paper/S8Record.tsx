import { AbsoluteFill, Easing, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { CameraRig } from "../../components/three/CameraRig";
import { TextSprite } from "../../components/three/TextSprite";
import { FONT_DISPLAY, FONT_TEXT } from "../../config/brand";
import { ramp, lerp, clamp01 } from "../../engine/deterministic";
import { FoldCounter, SpaceBackdrop } from "./S1Hook";
import { P } from "./palette";
import { CUE } from "./timeline";

const START = 60.45;
const LEN = 1219; // metres (Guinness: about 1,219 m)

/** Scene 8 (60.45–72.25 s): Britney Gallivan, 2002: a strip over a kilometre long, folded in half 12 times. */
export const S8Record: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const t = START + f / fps;
  const fr = (s: number) => Math.round((s - START) * fps);
  const fly = ramp(f, 0, fr(71.9), Easing.inOut(Easing.sin));
  const cam: [number, number, number] = [lerp(1.6, 0, fly), lerp(1.4, 95, fly), lerp(6, 110, fly)];
  const target: [number, number, number] = [0, 0, lerp(-30, -480, fly)];
  const yearO = ramp(f, fr(CUE.y2002 - 0.1), fr(CUE.y2002 + 0.3));
  const nameO = ramp(f, fr(CUE.britney - 0.1), fr(CUE.britney + 0.35));
  // Fold counter: 1..12, landing on 12 at "twelve".
  const k = Math.round(lerp(0, 12, ramp(f, fr(66.7), fr(CUE.twelve), Easing.inOut(Easing.quad))));
  const counterO = ramp(f, fr(66.5), fr(66.8));
  const kmO = ramp(f, fr(CUE.kilometer - 0.1), fr(CUE.kilometer + 0.35), Easing.out(Easing.back(1.6)));
  const markers = Array.from({ length: 12 }, (_, i) => (i + 1) * 100);
  return (
    <AbsoluteFill>
      <SpaceBackdrop />
      <ThreeCanvas width={width} height={height}>
        <CameraRig position={cam} target={target} fov={52} />
        <fog attach="fog" args={[P.ink0, 40, 1500]} />
        <ambientLight intensity={0.6} />
        <directionalLight position={[-3, 8, 4]} intensity={1.4} color="#fff3dd" />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, -LEN / 2]}>
          <planeGeometry args={[4000, 4000]} />
          <meshStandardMaterial color="#121a30" roughness={1} />
        </mesh>
        <gridHelper args={[3000, 150, "#24304f", "#1a2440"]} position={[0, -0.01, -600]} />
        {/* the strip (drawn wider than a real roll so it stays visible from far away) */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -LEN / 2]}>
          <planeGeometry args={[1.2, LEN]} />
          <meshStandardMaterial color={P.paper} emissive={P.paper} emissiveIntensity={0.35} roughness={0.9} />
        </mesh>
        {markers.map((m) => (
          <TextSprite key={m} text={m === 1200 ? "1,200 m" : `${m} m`} color={P.gold} size={3 + m / 32} position={[7 + m / 40, 2 + m / 60, -m]} opacity={clamp01((t - 61) / 0.6)} />
        ))}
      </ThreeCanvas>
      <div style={{ position: "absolute", top: 230, width: "100%", textAlign: "center" }}>
        <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 110, color: P.gold, opacity: yearO, lineHeight: 1 }}>2002</div>
        <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 76, color: P.text, opacity: nameO, marginTop: 14 }}>Britney Gallivan</div>
        <div style={{ fontFamily: FONT_TEXT, fontWeight: 500, fontSize: 34, letterSpacing: 3, color: P.dim, opacity: nameO, marginTop: 6, textTransform: "uppercase" }}>high school student</div>
      </div>
      <FoldCounter k={k} top={620} left={70} label="Folds" opacity={counterO} />
      <div style={{ position: "absolute", top: 640, right: 70, textAlign: "right", opacity: clamp01(kmO), transform: `scale(${lerp(0.7, 1, clamp01(kmO))})`, transformOrigin: "right center" }}>
        <div style={{ fontFamily: FONT_TEXT, fontWeight: 500, fontSize: 30, letterSpacing: 4, textTransform: "uppercase", color: P.dim }}>Paper strip</div>
        <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 96, color: P.gold, lineHeight: 1 }}>≈ 1.2 km</div>
      </div>
    </AbsoluteFill>
  );
};
