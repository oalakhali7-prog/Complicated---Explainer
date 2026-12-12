export const FPS = 30;
export const DURATION = 1925; // 64.17 s: narration 63.44 s + short hold

export type ScenePlan = { id: string; startFrame: number; endFrame: number; purpose: string };

export const SCENES: ScenePlan[] = [
  { id: "s1-hook", startFrame: 0, endFrame: 373, purpose: "Camera shows a light your eyes don't" },
  { id: "s2-spectrum", startFrame: 373, endFrame: 884, purpose: "Colour = wave length; infrared is longer than red" },
  { id: "s3-remote", startFrame: 884, endFrame: 1206, purpose: "Remote blinks an IR code the TV reads" },
  { id: "s4-sensor", startFrame: 1206, endFrame: 1436, purpose: "Sensor picks up IR, eye doesn't; filter" },
  { id: "s5-phones", startFrame: 1436, endFrame: 1545, purpose: "Back camera vs selfie camera" },
  { id: "s6-pixels", startFrame: 1545, endFrame: 1715, purpose: "IR leaks into R/G/B pixels: pale purple" },
  { id: "s7-payoff", startFrame: 1715, endFrame: DURATION, purpose: "It was shining the whole time" },
];

SCENES.forEach((s, i) => {
  if (!(s.startFrame < s.endFrame)) throw new Error(`${s.id}: start >= end`);
  if (!Number.isInteger(s.startFrame) || !Number.isInteger(s.endFrame)) throw new Error(`${s.id}: non-integer`);
  if (i === 0 && s.startFrame !== 0) throw new Error("first scene must start at 0");
  if (i > 0 && SCENES[i - 1].endFrame !== s.startFrame) throw new Error(`${s.id}: gap/overlap`);
});
if (SCENES[SCENES.length - 1].endFrame !== DURATION) throw new Error("last scene must reach DURATION");
if (new Set(SCENES.map((s) => s.id)).size !== SCENES.length) throw new Error("duplicate scene ids");

/** Narration times (s, from words.json) used as in-scene cues. */
export const CUE = {
  press: 2.96, screen: 3.66, flickers: 5.2, nowLook: 6.1, nothing: 8.82, soWhat: 9.68,
  light: 12.68, waves: 13.8, color: 16.24, blue: 16.8, red: 18.5, redLongest: 20.12, eyesCatch: 21.6,
  longer: 22.8, infrared: 25.44, stillLight: 26.48, eyesDont: 27.52,
  tinyLight: 30.46, onlyIR: 32.42, eachButton: 33.7, pattern: 35.5, code: 36.38, sensorTV: 37.86, reads: 39.02,
  camera: 40.38, sensorPick: 43.1, someIR: 44.26, filter: 46.62, block: 47.22,
  back: 48.5, nothingBack: 49.62, selfie: 50.18,
  noColor: 52.38, leaks: 53.94, pale: 55.7, purple: 56.06,
  neverDark: 58.7, shining: 59.98, cantSee: 62.3,
};
