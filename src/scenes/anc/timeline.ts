export const FPS = 30;
/** The ElevenLabs take starts 0.30 s into the video (placement only, the take is unchanged). */
export const VOICE_OFFSET = 0.3;
export const DURATION = 2115; // 70.5 s: 0.3 s lead-in + 68.88 s narration + 1.3 s hold

export type ScenePlan = { id: string; startFrame: number; endFrame: number; purpose: string };

export const SCENES: ScenePlan[] = [
  { id: "s1-hook", startFrame: 0, endFrame: 148, purpose: "Headphones make noise to make silence?" },
  { id: "s2-wave", startFrame: 148, endFrame: 379, purpose: "Sound is air squeezed and stretched" },
  { id: "s3-copy", startFrame: 379, endFrame: 712, purpose: "Mic hears the noise; chip makes a flipped copy" },
  { id: "s4-cancel", startFrame: 712, endFrame: 1182, purpose: "Push meets pull: they cancel; air barely moves" },
  { id: "s5-check", startFrame: 1182, endFrame: 1317, purpose: "Inner mic checks what's left" },
  { id: "s6-late", startFrame: 1317, endFrame: 1663, purpose: "Copy is a bit late; long waves still line up" },
  { id: "s7-high", startFrame: 1663, endFrame: 1918, purpose: "Short waves don't; cushions block those" },
  { id: "s8-payoff", startFrame: 1918, endFrame: DURATION, purpose: "Two sounds fighting to a draw" },
];

SCENES.forEach((s, i) => {
  if (!(s.startFrame < s.endFrame)) throw new Error(`${s.id}: start >= end`);
  if (!Number.isInteger(s.startFrame) || !Number.isInteger(s.endFrame)) throw new Error(`${s.id}: non-integer`);
  if (i === 0 && s.startFrame !== 0) throw new Error("first scene must start at 0");
  if (i > 0 && SCENES[i - 1].endFrame !== s.startFrame) throw new Error(`${s.id}: gap/overlap`);
});
if (SCENES[SCENES.length - 1].endFrame !== DURATION) throw new Error("last scene must reach DURATION");
if (new Set(SCENES.map((s) => s.id)).size !== SCENES.length) throw new Error("duplicate scene ids");

/** Video-time cues (s), from words.json (voice offset included). */
export const CUE = {
  noise: 1.42, silence: 3.3, how: 4.22,
  sound: 4.94, squeezed: 6.62, stretched: 7.5, overOver: 8.34, wave: 11.48,
  picture: 12.62, hum: 13.48, plane: 14.04, ear: 15.48, mic: 16.52, outside: 17.44, chip: 19.88, copy: 20.72, flips: 22.0, upside: 22.64,
  where1: 23.72, push1: 24.32, pull1: 26.08, where2: 26.88, pull2: 27.44, push2: 28.64,
  speaker: 29.52, plays: 30.0, intoEar: 31.52, meet: 33.2, cancel: 34.96, air: 36.0, barely: 37.28, quiet: 38.5,
  second: 39.4, inside: 40.52, checks: 41.04, left: 41.8, fixing: 42.68,
  but: 43.9, catch: 44.56, late: 47.52, deepHum: 48.28, hardly: 49.28, waves: 50.64, longer: 52.06, tall: 53.0, linesUp: 54.6,
  quick: 55.56, high: 56.04, chatter: 57.12, clinking: 57.84, ruins: 59.6, cushions: 61.6, block: 62.4,
  so: 63.94, empty: 65.84, twoSounds: 66.8, fighting: 67.88, draw: 68.58, end: 69.18,
};
