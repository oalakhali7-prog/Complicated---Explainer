import words from "./words.json";

export const FPS = 30;
export const DURATION = 2146; // 71.53 s: narration 71.04 s + short hold

export type ScenePlan = { id: string; startFrame: number; endFrame: number; purpose: string };

export const SCENES: ScenePlan[] = [
  { id: "s1-tear", startFrame: 0, endFrame: 267, purpose: "A torn QR code still scans" },
  { id: "s2-pieces", startFrame: 267, endFrame: 426, purpose: "Every square carries part of the message" },
  { id: "s3-total", startFrame: 426, endFrame: 975, purpose: "A total is backup that rebuilds a lost number" },
  { id: "s4-layout", startFrame: 975, endFrame: 1221, purpose: "Real layout: message plus lots of backup" },
  { id: "s5-damage", startFrame: 1221, endFrame: 1407, purpose: "Damage is worked out from the backup" },
  { id: "s6-thirty", startFrame: 1407, endFrame: 1572, purpose: "Up to about 30% can be lost" },
  { id: "s7-corners", startFrame: 1572, endFrame: 1812, purpose: "Corner squares find and orient the code" },
  { id: "s8-logo", startFrame: 1812, endFrame: 1966, purpose: "Logos work because of the backup" },
  { id: "s9-payoff", startFrame: 1966, endFrame: DURATION, purpose: "Message + repair kit" },
];

SCENES.forEach((s, i) => {
  if (!(s.startFrame < s.endFrame)) throw new Error(`${s.id}: start >= end`);
  if (!Number.isInteger(s.startFrame) || !Number.isInteger(s.endFrame)) throw new Error(`${s.id}: non-integer`);
  if (i === 0 && s.startFrame !== 0) throw new Error("first scene must start at 0");
  if (i > 0 && SCENES[i - 1].endFrame !== s.startFrame) throw new Error(`${s.id}: gap/overlap`);
});
if (SCENES[SCENES.length - 1].endFrame !== DURATION) throw new Error("last scene must reach DURATION");
if (new Set(SCENES.map((s) => s.id)).size !== SCENES.length) throw new Error("duplicate scene ids");

export const startOf = (id: string) => SCENES.find((s) => s.id === id)!.startFrame;

/** Start time (s) of the n-th occurrence (1-based) of a script word, from the aligned audio. */
export const W = (word: string, n = 1) => {
  const norm = (w: string) => w.toLowerCase().replace(/[^a-z0-9']/g, "");
  let k = 0;
  for (const w of words as { word: string; start: number }[]) if (norm(w.word) === norm(word) && ++k === n) return w.start;
  throw new Error(`cue word not found: ${word} #${n}`);
};
