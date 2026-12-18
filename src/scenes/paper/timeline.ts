export const FPS = 30;
export const DURATION = 2415; // 80.5 s: narration 79.04 s + short hold

export type ScenePlan = { id: string; startFrame: number; endFrame: number; purpose: string };

const f = (s: number) => Math.round(s * FPS);

export const SCENES: ScenePlan[] = [
  { id: "s1-hook", startFrame: 0, endFrame: f(7.7), purpose: "42 folds reach the Moon, yet people stop at ~7" },
  { id: "s2-thin", startFrame: f(7.7), endFrame: f(11.3), purpose: "One sheet is about as thin as a hair" },
  { id: "s3-fold", startFrame: f(11.3), endFrame: f(20.8), purpose: "Each fold doubles the layers" },
  { id: "s4-tower", startFrame: f(20.8), endFrame: f(32.85), purpose: "Doubling explodes: Everest at 27, Moon at 42" },
  { id: "s5-halve", startFrame: f(32.85), endFrame: f(40.5), purpose: "Thicker and smaller at the same time" },
  { id: "s6-block", startFrame: f(40.5), endFrame: f(48.1), purpose: "Fold 7: a near-cube, nothing left to bend" },
  { id: "s7-curve", startFrame: f(48.1), endFrame: f(60.45), purpose: "The curve eats paper: ~4x per extra fold" },
  { id: "s8-record", startFrame: f(60.45), endFrame: f(72.25), purpose: "Gallivan: 12 folds, strip over 1 km" },
  { id: "s9-payoff", startFrame: f(72.25), endFrame: DURATION, purpose: "The paper runs out long before the Moon" },
];

SCENES.forEach((s, i) => {
  if (!(s.startFrame < s.endFrame)) throw new Error(`${s.id}: start >= end`);
  if (!Number.isInteger(s.startFrame) || !Number.isInteger(s.endFrame)) throw new Error(`${s.id}: non-integer`);
  if (i === 0 && s.startFrame !== 0) throw new Error("first scene must start at 0");
  if (i > 0 && SCENES[i - 1].endFrame !== s.startFrame) throw new Error(`${s.id}: gap/overlap`);
});
if (SCENES[SCENES.length - 1].endFrame !== DURATION) throw new Error("last scene must reach DURATION");
if (new Set(SCENES.map((s) => s.id)).size !== SCENES.length) throw new Error("duplicate scene ids");

/** Narration times in seconds (from words.json). */
export const CUE = {
  moon1: 4.0,
  soWhy: 4.76,
  seven: 7.08,
  hair: 10.86,
  once: 11.86,
  two: 13.1,
  four: 15.08,
  eight: 16.0,
  sixteen: 16.66,
  thirtyTwo: 17.62,
  doubles: 19.52,
  explodes: 25.02,
  twentySeven: 26.42,
  everest: 29.54,
  fortyTwo: 30.46,
  moon2: 32.3,
  catch: 33.82,
  cuts: 35.54,
  thicker: 38.04,
  smaller: 38.84,
  foldSeven: 40.76,
  block: 43.84,
  wide: 45.84,
  bend: 47.52,
  wrap: 52.6,
  curve: 54.48,
  every: 56.3,
  four2: 58.04,
  y2002: 60.64,
  britney: 63.08,
  proved: 65.68,
  twelve: 69.08,
  kilometer: 71.08,
  neverProblem: 73.56,
  paperWas: 74.74,
  doubling: 75.86,
  guess: 78.42,
};
