import { AbsoluteFill, Easing, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { CameraRig } from "../../components/three/CameraRig";
import { FoldWorld } from "./FoldWorld";
import { ramp, lerp } from "../../engine/deterministic";
import { Counter, Note, Pill, popAt } from "./Overlays";
import { P } from "./palette";
import { CUE } from "./timeline";

const T0 = 4.6;
const STARTS = [4.85, 5.4, 5.95, 6.5, 7.05]; // folds 3..7
const DUR = 0.42;
const FAIL = 7.8;

/** Scene 2 (4.6–13.0 s): folds 3–7 at true thickness; the 8th fold springs back. */
export const S2Stuck: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const t = T0 + f / fps;
  let k = 2, p = 0;
  STARTS.forEach((a) => { if (t >= a + DUR) k++; else if (t > a) p = Easing.inOut(Easing.cubic)((t - a) / DUR); });
  if (t > FAIL) { // tries to lift, can't, springs back with a damped wobble
    const u = t - FAIL;
    p = u < 0.45 ? 0.16 * Math.sin((u / 0.45) * Math.PI) : 0.03 * Math.exp(-(u - 0.45) * 6) * Math.sin((u - 0.45) * 28);
    p = Math.max(0, p);
  }
  const fc = k + (t < FAIL ? p : 0);
  const size = 0.3 * 2 ** (-fc / 2);
  const push = ramp(f, Math.round((CUE.so - T0) * fps), Math.round((13.0 - T0) * fps), Easing.inOut(Easing.quad));
  const d = (3.2 * size + 0.06) * lerp(1, 0.78, push);
  const az = 0.55 + 0.05 * (t - T0) + 0.35 * push;
  const el = 0.6 - 0.18 * push;
  const T = 2 ** fc * 0.0001;
  const cam: [number, number, number] = [d * Math.cos(el) * Math.sin(az), T * 0.5 + d * Math.sin(el), d * Math.cos(el) * Math.cos(az)];
  const folds = Math.min(7, k);
  const lastStart = STARTS[folds - 3];
  const pop = folds >= 3 ? popAt(f, Math.round((lastStart + DUR - T0) * fps)) : 0;
  const stuck = ramp(f, Math.round((FAIL + 0.3 - T0) * fps), Math.round((FAIL + 0.55 - T0) * fps), Easing.out(Easing.back(2)));
  const fact = ramp(f, Math.round((CUE.so - T0) * fps), Math.round((CUE.so - T0) * fps) + 10);
  const fact2 = ramp(f, Math.round((CUE.thick - T0) * fps), Math.round((CUE.thick - T0) * fps) + 10);
  return (
    <AbsoluteFill>
      <ThreeCanvas width={width} height={height} camera={{ fov: 40, near: 0.002, far: 2000 }}>
        <CameraRig position={cam} target={[0, T * 0.45 - 0.07 * d, 0]} fov={40} near={0.002} far={2000} />
        <FoldWorld k={k} p={p} stars={0.25} />
      </ThreeCanvas>
      <Counter label="folds" value={String(folds)} pop={pop} />
      <div style={{ position: "absolute", top: 440, width: "100%", textAlign: "center" }}>
        <Pill color={P.red} opacity={Math.min(1, stuck * 1.5)} scale={0.6 + 0.4 * stuck}>STUCK</Pill>
      </div>
      <div style={{ position: "absolute", top: 1120, width: "100%", display: "flex", justifyContent: "center", gap: 40 }}>
        <Box o={fact} title="one sheet" value="0.1 mm" />
        <Box o={fact2} title="this little block" value="≈ 13 mm" gold />
      </div>
    </AbsoluteFill>
  );
};

const Box: React.FC<{ o: number; title: string; value: string; gold?: boolean }> = ({ o, title, value, gold }) => (
  <div style={{ opacity: o, transform: `translateY(${(1 - o) * 16}px)`, padding: "16px 30px", borderRadius: 18, background: "rgba(7,11,21,0.7)", border: `2px solid ${gold ? P.gold : P.dim}66`, textAlign: "center", minWidth: 300 }}>
    <div style={{ fontFamily: "'Inter', sans-serif", fontWeight: 500, fontSize: 28, color: P.dim }}>{title}</div>
    <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 64, color: gold ? P.gold : P.text }}>{value}</div>
  </div>
);
