export const FPS = 30;
export const DURATION = 2088; // 69.6 s: narration 68.56 s + short hold

export type ScenePlan = { id: string; startFrame: number; endFrame: number; purpose: string };

export const SCENES: ScenePlan[] = [
  { id: "s1-hook", startFrame: 0, endFrame: 138, purpose: "42 folds would reach the Moon" },
  { id: "s2-stuck", startFrame: 138, endFrame: 390, purpose: "Real paper gets stuck near 7 folds" },
  { id: "s3-doubling", startFrame: 390, endFrame: 765, purpose: "Each fold doubles the layers: 1…128" },
  { id: "s4-catch", startFrame: 765, endFrame: 1257, purpose: "Half as long, twice as thick; the bend eats paper" },
  { id: "s5-gallivan", startFrame: 1257, endFrame: 1530, purpose: "12 folds needed a strip over 1 km long" },
  { id: "s6-zoom", startFrame: 1530, endFrame: 1835, purpose: "Unlimited doubling: building at 23, Moon at 42" },
  { id: "s7-close", startFrame: 1835, endFrame: DURATION, purpose: "Doubling: flat for ages, then huge" },
];

SCENES.forEach((s, i) => {
  if (!(s.startFrame < s.endFrame)) throw new Error(`${s.id}: start >= end`);
  if (!Number.isInteger(s.startFrame) || !Number.isInteger(s.endFrame)) throw new Error(`${s.id}: non-integer`);
  if (i === 0 && s.startFrame !== 0) throw new Error("first scene must start at 0");
  if (i > 0 && SCENES[i - 1].endFrame !== s.startFrame) throw new Error(`${s.id}: gap/overlap`);
});
if (SCENES[SCENES.length - 1].endFrame !== DURATION) throw new Error("last scene must reach DURATION");
if (new Set(SCENES.map((s) => s.id)).size !== SCENES.length) throw new Error("duplicate scene ids");

/** Narration cue times in seconds (from words.json). */
export const CUE = {
  fortyTwo: 1.68, reach: 3.44, moon: 3.96,
  tryIt: 4.68, stuck: 6.56, seven: 7.36, so: 8.6, thick: 11.24,
  doubles: 13.96, one: 15.42, two: 16.54, four: 17.98, eight: 18.94, after: 19.7, oneTwentyEight: 22.26, notebook: 24.78,
  catch: 26.18, eachFold: 26.82, halfLong: 28.74, thicker: 30.76, shorter: 31.6, bend: 33.6, curve: 36.56, eats: 36.96, soon: 38.34, tooThick: 40.72, toBend: 41.32,
  student: 42.06, britney: 43.32, twelve: 46.34, strip: 48.18, kilometer: 49.94,
  imagine: 51.66, keepGoing: 53.18, twentyThree: 54.26, tallest: 56.7, fortyTwoB: 58.66, past: 60.0, moonB: 60.62,
  strange: 61.78, tiny: 64.1, longTime: 65.02, suddenly: 66.56, huge: 67.74, end: 68.56,
};
