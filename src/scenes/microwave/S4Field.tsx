import { AbsoluteFill, Easing, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useMemo } from "react";
import { CameraRig } from "../../components/three/CameraRig";
import { StudioEnvironment } from "../../components/three/Environment";
import { WaterMolecule } from "../../components/three/WaterMolecule";
import { Backdrop } from "../../components/effects/Backdrop";
import { Tag } from "../../components/typography/Tag";
import { C, FONT_DISPLAY, FONT_TEXT } from "../../config/brand";
import { lerp, ramp, seeded, wobble } from "../../engine/deterministic";
import { CUE } from "./timeline";

const COLS = 6, ROWS = 6;
const OMEGA = 2 * Math.PI * 0.55; // on-screen field frequency (Hz): billions of times slower than real

/** Scene 4 (27.35–41.70 s): the field flips; molecules lag and jostle; heat. */
export const S4Field: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const s0 = Math.round(27.35 * fps);
  const at = (sec: number) => Math.round(sec * fps) - s0;
  const t = f / fps;

  const mols = useMemo(() => {
    const r = seeded(2450);
    return Array.from({ length: COLS * ROWS }, (_, i) => {
      const c = i % COLS, row = Math.floor(i / COLS);
      return {
        x: -2.25 + c * 0.84 + (r() - 0.5) * 0.25 + (row % 2) * 0.28,
        y: -0.35 + row * 0.7 + (r() - 0.5) * 0.2,
        z: (r() - 0.5) * 0.8,
        base: (r() - 0.5) * 2.4,
        lag: 0.5 + r() * 0.9,
        amp: 0.55 + r() * 0.4,
        tilt: (r() - 0.5) * 1.2,
        seed: r() * 100,
      };
    });
  }, []);

  const fieldOn = ramp(f, at(CUE.flips) - 6, at(CUE.flips) + 12);
  // Field strength as a smooth function of absolute time (starts when fieldOn rises).
  const tf = Math.max(0, t - (at(CUE.flips) / fps - 0.2));
  const E = Math.sin(OMEGA * tf) * fieldOn;
  const jostle = ramp(f, at(CUE.tangled), at(CUE.tangled) + 30);
  const heat = ramp(f, at(CUE.twisting), at(CUE.heat) + 50, Easing.inOut(Easing.quad));
  const label = ramp(f, at(30.4), at(30.4) + 12);
  const tag = ramp(f, at(CUE.twisting) - 15, at(CUE.twisting));
  const push = ramp(f, 0, 430, Easing.inOut(Easing.sin));

  return (
    <AbsoluteFill>
      <Backdrop top="#152231" warm={heat * 0.85} />
      <ThreeCanvas width={width} height={height}>
        <CameraRig position={[0.3 * Math.sin(t * 0.3), 1.5, lerp(12.4, 11.6, push)]} target={[0, 0.9, 0]} fov={50} />
        <StudioEnvironment intensity={0.45} />
        <ambientLight intensity={0.25} />
        <directionalLight position={[-3, 6, 7]} intensity={2.0} />
        <directionalLight position={[5, 0, -4]} intensity={1.3} color={heat > 0.5 ? "#ff9a5a" : "#4cc9f0"} />
        {mols.map((m, i) => {
          // Lagged response to the field (phase lag), partial swing (they're held by neighbours),
          // plus jitter that grows with jostling. Dipole along +x at rotZ = +π/2.
          const follow = m.amp * Math.sin(OMEGA * tf - m.lag) * fieldOn;
          const jit = wobble(t * (2 + 3 * jostle), m.seed);
          const rotZ = m.base + follow * 1.3 + jit * (0.15 + 0.55 * jostle);
          const dx = wobble(t * 3.1, m.seed + 1) * 0.12 * jostle;
          const dy = wobble(t * 2.7, m.seed + 2) * 0.12 * jostle;
          return <WaterMolecule key={i} position={[m.x + dx, m.y + dy, m.z]} rotationZ={rotZ} rotationY={m.tilt} scale={0.36} heat={heat} />;
        })}
      </ThreeCanvas>
      {/* field indicator */}
      <div style={{ position: "absolute", top: 225, width: "100%", textAlign: "center", fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 52, color: C.text }}>Electric field</div>
      <svg width={1080} height={160} style={{ position: "absolute", top: 290 }}>
        <g transform={`translate(540 80) scale(${E || 0.0001} 1)`}>
          <line x1={-300} y1={0} x2={270} y2={0} stroke={C.field} strokeWidth={14} strokeLinecap="round" />
          <path d="M 250 -42 L 320 0 L 250 42 Z" fill={C.field} />
        </g>
        <circle cx={540} cy={80} r={7} fill={C.dim} />
      </svg>
      <div style={{ position: "absolute", top: 448, width: "100%", textAlign: "center", fontFamily: FONT_TEXT, fontWeight: 700, fontSize: 40, color: C.field, opacity: label }}>
        ≈ 2.45 billion cycles every second
      </div>
      <Tag top={1250} opacity={tag}>Simplified · shown billions of times slower</Tag>
    </AbsoluteFill>
  );
};
