import { AbsoluteFill, Sequence, interpolate, useCurrentFrame } from "remotion";

/** Mounts a scene for [start, end) plus a crossfade overlap at the end. */
export const SceneWindow: React.FC<{ start: number; end: number; fadeIn?: number; fadeOut?: number; children: React.ReactNode; name: string }> = ({ start, end, fadeIn = 10, fadeOut = 10, children, name }) => (
  <Sequence from={start} durationInFrames={end - start + fadeOut} name={name} layout="none">
    <Fader dur={end - start + fadeOut} fadeIn={fadeIn} fadeOut={fadeOut}>{children}</Fader>
  </Sequence>
);

const Fader: React.FC<{ dur: number; fadeIn: number; fadeOut: number; children: React.ReactNode }> = ({ dur, fadeIn, fadeOut, children }) => {
  const f = useCurrentFrame();
  const o = Math.min(
    fadeIn > 0 ? interpolate(f, [0, fadeIn], [0, 1], { extrapolateRight: "clamp" }) : 1,
    fadeOut > 0 ? interpolate(f, [dur - fadeOut, dur], [1, 0], { extrapolateLeft: "clamp" }) : 1,
  );
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};
