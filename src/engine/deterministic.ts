import { Easing, interpolate } from "remotion";

/** Mulberry32 seeded PRNG: same seed, same sequence, every render. */
export const seeded = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/** Smooth deterministic noise in [-1,1] from absolute time and a seed. */
export const wobble = (t: number, seed: number) =>
  (Math.sin(t * 1.7 + seed * 12.9898) * 0.5 +
    Math.sin(t * 2.9 + seed * 78.233) * 0.3 +
    Math.sin(t * 4.3 + seed * 37.719) * 0.2);

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** Eased 0..1 progress between two frames. */
export const ramp = (frame: number, from: number, to: number, ease = Easing.inOut(Easing.cubic)) =>
  interpolate(frame, [from, to], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const secToFrame = (s: number, fps: number) => Math.round(s * fps);
