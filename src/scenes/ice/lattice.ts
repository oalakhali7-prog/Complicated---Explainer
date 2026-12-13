import { seeded } from "../../engine/deterministic";

/**
 * Oxygen positions of ordinary ice (ice Ih, wurtzite-type): hexagonal cell
 * with c = a·√(8/3); 4 atoms per cell at fractional (0,0,0), (2/3,1/3,1/2),
 * (0,0,3/8), (2/3,1/3,7/8). Each atom has 4 neighbours at 3c/8.
 * The c-axis is world z, so looking along z shows the six-sided channels.
 */
export const A = 1.6;
export const Cc = A * Math.sqrt(8 / 3);
export const BOND = (3 / 8) * Cc;
export type V3 = [number, number, number];

const build = () => {
  const basis: V3[] = [[0, 0, 0], [1 / 3, 1 / 3, 1 / 2], [0, 0, 3 / 8], [1 / 3, 1 / 3, 7 / 8]];
  // centre on a channel axis at fractional (2/3, 2/3) (60° cell vectors)
  const cx = A, cy = A / Math.sqrt(3);
  const pts: V3[] = [];
  for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) for (let k = 0; k < 2; k++) for (const b of basis) {
    const fx = i + b[0], fy = j + b[1], fz = k + b[2];
    const x = fx * A + fy * (A / 2) - cx, y = fy * (A * Math.sqrt(3) / 2) - cy, z = fz * Cc;
    if (Math.hypot(x, y) < 3.9) pts.push([x, y, z - Cc * 0.9]);
  }
  const findBonds = (q: V3[]) => {
    const out: [number, number][] = [];
    for (let i = 0; i < q.length; i++) for (let j = i + 1; j < q.length; j++) {
      const d = Math.hypot(q[i][0] - q[j][0], q[i][1] - q[j][1], q[i][2] - q[j][2]);
      if (Math.abs(d - BOND) < 0.05) out.push([i, j]);
    }
    return out;
  };
  // drop dangling atoms (only one link) at the top and bottom faces
  const deg0 = pts.map(() => 0); findBonds(pts).forEach(([a, b]) => { deg0[a]++; deg0[b]++; });
  const kept = pts.filter((_, i) => deg0[i] >= 2);
  pts.length = 0; pts.push(...kept);
  const bonds = findBonds(pts);
  // Liquid rest positions: same molecules, packed a bit closer, scrambled, then relaxed apart.
  const rnd = seeded(917);
  const liq: V3[] = pts.map((p) => [p[0] * 0.93 + (rnd() - 0.5) * 1.3, p[1] * 0.93 + (rnd() - 0.5) * 1.3, p[2] * 0.93 + (rnd() - 0.5) * 1.3]);
  const MIN = 0.78;
  for (let it = 0; it < 60; it++) for (let i = 0; i < liq.length; i++) for (let j = i + 1; j < liq.length; j++) {
    const d = [liq[j][0] - liq[i][0], liq[j][1] - liq[i][1], liq[j][2] - liq[i][2]];
    const L = Math.hypot(d[0], d[1], d[2]) || 1e-3;
    if (L < MIN) { const push = (MIN - L) / 2 / L; for (let q = 0; q < 3; q++) { liq[i][q] -= d[q] * push; liq[j][q] += d[q] * push; } }
  }
  // Candidate pairs for fleeting liquid links
  const near: [number, number][] = [];
  for (let i = 0; i < liq.length; i++) for (let j = i + 1; j < liq.length; j++) {
    if (Math.hypot(liq[i][0] - liq[j][0], liq[i][1] - liq[j][1], liq[i][2] - liq[j][2]) < 1.25) near.push([i, j]);
  }
  // Highlight: an interior atom with 4 bonds, nearest the top-centre
  const deg = pts.map(() => 0); bonds.forEach(([a, b]) => { deg[a]++; deg[b]++; });
  let hi = 0, best = 1e9;
  pts.forEach((p, i) => { if (deg[i] === 4) { const s = Math.hypot(p[0] - 1.2, p[1] - 0.2) + Math.abs(p[2] - 0.6); if (s < best) { best = s; hi = i; } } });
  // Channel ring at the centre: atoms of the top layer within ~A/√3 of the axis
  const zTop = Math.max(...pts.map((p) => p[2]));
  return { pts, bonds, liq, near, hi, zTop };
};

export const LATTICE = build();
