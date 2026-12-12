export type Word = { word: string; start: number; end: number };
export type CaptionDef = [wordCount: number, display: string];
export type Caption = { text: string; start: number; end: number };

/**
 * Turns aligned words into phrase captions. Each def consumes `wordCount`
 * consecutive script words; timing comes only from the aligned audio.
 * `display` may write spoken numbers as digits; *word* marks accent colour.
 */
export const buildCaptions = (words: Word[], defs: CaptionDef[]): Caption[] => {
  const total = defs.reduce((s, d) => s + d[0], 0);
  if (total !== words.length) throw new Error(`caption defs cover ${total} words, script has ${words.length}`);
  let i = 0;
  const caps = defs.map(([n, text]) => {
    const c = { text, start: words[i].start, end: words[i + n - 1].end };
    i += n;
    return c;
  });
  // Hold each caption until the next one if the gap is short, to avoid flicker.
  for (let k = 0; k < caps.length - 1; k++) {
    const gap = caps[k + 1].start - caps[k].end;
    if (gap < 0.6) caps[k].end = caps[k + 1].start;
    else caps[k].end += 0.25;
  }
  caps[caps.length - 1].end += 0.4;
  return caps;
};
