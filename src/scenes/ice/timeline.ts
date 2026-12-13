export const FPS = 30;
export const DURATION = 2190; // 73.0 s: narration 71.92 s + short hold

export type ScenePlan = { id: string; startFrame: number; endFrame: number; purpose: string };

export const SCENES: ScenePlan[] = [
  { id: "s1-sink", startFrame: 0, endFrame: 329, purpose: "Wax and iron sink in their own liquid; ice floats" },
  { id: "s2-molecules", startFrame: 329, endFrame: 1122, purpose: "Liquid: tumbling, packed close. Ice: 4 neighbours, six-sided rings, empty middles" },
  { id: "s3-expand", startFrame: 1122, endFrame: 1404, purpose: "Ice takes ~9% more room, so it floats" },
  { id: "s4-iceberg", startFrame: 1404, endFrame: 1559, purpose: "About 1/10 of an iceberg is above water" },
  { id: "s5-lid", startFrame: 1559, endFrame: 1836, purpose: "Ice forms a lid on top of a lake" },
  { id: "s6-whatif", startFrame: 1836, endFrame: 1977, purpose: "If ice sank, lakes would freeze from the bottom up" },
  { id: "s7-fish", startFrame: 1977, endFrame: DURATION, purpose: "Fish wait out the winter in liquid water under the ice" },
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
  wax: 0.0, waxSinks: 3.28, iron: 4.18, most: 5.72, why: 8.34, iceFloat: 9.3,
  molecules: 12.58, tiny: 13.54, hold: 15.6, liquid: 17.04, tumble: 18.84, grab: 20.2, letGo: 21.24, close: 24.12,
  freezes: 26.12, four: 28.76, angles: 30.36, rings: 32.2, six: 32.88, honeycomb: 34.08, middle: 35.12, empty: 36.4,
  nine: 39.0, room: 40.08, same: 41.78, space: 42.74, lighter: 44.46, floats: 46.26,
  tenth: 48.06, iceberg: 49.02, below: 51.36,
  life: 54.16, winter: 54.84, top: 56.44, lid: 57.72, keeps: 58.4, underneath: 60.56,
  sank: 61.92, bottom: 63.8, layer: 64.64, layer2: 65.44,
  instead: 66.16, fish: 67.98, liquidWater: 69.52, underIce: 71.2, end: 71.9,
};
