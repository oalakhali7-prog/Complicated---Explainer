import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import "@fontsource/space-grotesk/700.css";

export const TechTest: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const t = frame / fps;
  return (
    <AbsoluteFill style={{ background: "#0b0f14" }}>
      <ThreeCanvas width={width} height={height} camera={{ position: [0, 0, 6 - t], fov: 40 }}>
        <ambientLight intensity={0.3} />
        <directionalLight position={[3, 4, 5]} intensity={2} />
        <mesh rotation={[0.4, t, 0]}>
          <torusKnotGeometry args={[1, 0.3, 128, 32]} />
          <meshStandardMaterial color="#e4572e" roughness={0.35} metalness={0.2} />
        </mesh>
      </ThreeCanvas>
      <div style={{ position: "absolute", top: 300, width: "100%", textAlign: "center", color: "#f4f1ea", fontFamily: "Space Grotesk", fontSize: 90, opacity: interpolate(frame, [0, 15], [0, 1], { extrapolateRight: "clamp" }) }}>Tech test</div>
      <AbsoluteFill style={{ background: "#000", opacity: interpolate(frame, [45, 60], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }} />
    </AbsoluteFill>
  );
};
