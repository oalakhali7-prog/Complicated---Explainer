// Damage shapes in module coordinates (0..size, x = column, y = row). Shared by the
// video and by tools/qr/check.mjs, which proves each damaged code still decodes.

/** Jagged tear across the bottom-right corner (no finder square there). */
export const TEAR: [number, number][] = [
  [33, 15.6], [31.4, 17.0], [30.6, 19.1], [29.0, 20.0], [28.3, 22.1], [26.6, 22.9], [26.1, 24.9],
  [24.4, 25.6], [23.9, 27.4], [22.1, 28.1], [21.6, 30.1], [19.8, 31.0], [18.4, 33],
  [33, 33],
];

/** Centre logo badge (square, in modules). */
export const LOGO = { cx: 14.5, cy: 14.5, half: 4.5 };

/** Scratch, stain and rip used in the "damage" scene. */
export const SCRATCH: { a: [number, number]; b: [number, number]; w: number } = { a: [3.0, 10.5], b: [17.5, 15.5], w: 1.3 };
export const STAIN = { cx: 21.5, cy: 10.5, r: 3.6 };
export const RIP: [number, number][] = [[-2, 19.5], [4.2, 20.4], [8.8, 19.6], [12.6, 21.0], [12.2, 22.0], [8.6, 20.9], [4.0, 21.8], [-2, 21.2]];

export const insidePoly = (poly: [number, number][], x: number, y: number) => {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
};
export const inScratch = (x: number, y: number) => {
  const { a, b, w } = SCRATCH, dx = b[0] - a[0], dy = b[1] - a[1];
  const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy) < w / 2;
};
export const inStain = (x: number, y: number) => Math.hypot(x - STAIN.cx, y - STAIN.cy) < STAIN.r;
export const inLogo = (x: number, y: number) => Math.abs(x - LOGO.cx) < LOGO.half && Math.abs(y - LOGO.cy) < LOGO.half;

/** "About 30%" scene: a run of whole blocks (codewords) in placement order. 22 of 70 blocks = 31%,
 *  11 from each of the two interleaved blocks: the most level H can fix. */
export const LOST_FROM = 40;
export const LOST_COUNT = 22;
