export const FPS = 30;
export const DURATION = 2080; // 69.33 s: narration 68.84 s + short hold

export type ScenePlan = { id: string; startFrame: number; endFrame: number; purpose: string };

export const SCENES: ScenePlan[] = [
  { id: "s1-hook", startFrame: 0, endFrame: 173, purpose: "The 'tuned to water' story is wrong" },
  { id: "s2-spectrum", startFrame: 173, endFrame: 467, purpose: "Water absorbs best near 20 GHz; oven is at 2.45 GHz" },
  { id: "s3-molecule", startFrame: 467, endFrame: 821, purpose: "Polar molecule turns to line up with a field" },
  { id: "s4-field", startFrame: 821, endFrame: 1251, purpose: "Flipping field, lagging jostling molecules = heat" },
  { id: "s5-depth", startFrame: 1251, endFrame: 1595, purpose: "Off-peak frequency reaches deeper" },
  { id: "s6-standing", startFrame: 1595, endFrame: 1811, purpose: "Standing waves: hot/cold spots; turntable" },
  { id: "s7-payoff", startFrame: 1811, endFrame: DURATION, purpose: "Not tuned to water, and that's lucky" },
];

// Validate the plan once at module load.
SCENES.forEach((s, i) => {
  if (!(s.startFrame < s.endFrame)) throw new Error(`${s.id}: start >= end`);
  if (!Number.isInteger(s.startFrame) || !Number.isInteger(s.endFrame)) throw new Error(`${s.id}: non-integer`);
  if (i === 0 && s.startFrame !== 0) throw new Error("first scene must start at 0");
  if (i > 0 && SCENES[i - 1].endFrame !== s.startFrame) throw new Error(`${s.id}: gap/overlap`);
});
if (SCENES[SCENES.length - 1].endFrame !== DURATION) throw new Error("last scene must reach DURATION");
if (new Set(SCENES.map((s) => s.id)).size !== SCENES.length) throw new Error("duplicate scene ids");

/** Narration times (seconds, from words.json after silence snapping) of beats used for in-scene animation cues. */
export const CUE = {
  itIsnt: 5.02,
  sweetSpot: 6.04,
  twentyGHz: 11.92,
  ovenRuns: 13.28,
  lopsided: 18.16,
  negative: 20.44,
  positive: 22.3,
  field: 24.3,
  lineUp: 25.72,
  flips: 28.48,
  twisting: 32.86,
  tangled: 35.42,
  heat: 39.46,
  near20: 44.16,
  at245: 48.48,
  fade: 50.14,
  bounce: 54.38,
  hotCold: 57.14,
  plateTurns: 58.96,
  notTuned: 60.72,
  lucky: 63.22,
  ifItWere: 64.38,
  scorch: 65.24,
  end: 68.6,
};
