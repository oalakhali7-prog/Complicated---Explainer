/** Deterministic drop motion of a block into a liquid. Times in seconds. */
export const dropY = (
  t: number, tDrop: number, o: { startY: number; surface: number; size: number; floor: number; mode: "sink" | "float"; sinkTime?: number; submerged?: number },
) => {
  const half = o.size / 2;
  const fallDur = 0.38;
  const y0 = o.surface + half; // block bottom touching the surface
  if (t < tDrop) return o.startY + Math.sin(t * 2.2) * 0.04;
  const tf = t - tDrop;
  if (tf < fallDur) { const k = tf / fallDur; return o.startY + (y0 - half * 0.3 - o.startY) * k * k; }
  const tau = tf - fallDur;
  const entry = y0 - half * 0.3;
  if (o.mode === "sink") {
    const end = o.floor + half;
    const k = 1 - Math.exp(-tau / ((o.sinkTime ?? 2) / 3.5));
    return entry + (end - entry) * Math.min(1, k * 1.002);
  }
  const sub = o.submerged ?? 0.92; // fraction under water at rest
  const eq = o.surface + half - sub * o.size;
  return eq + (entry - eq) * Math.exp(-2.4 * tau) * Math.cos(6.5 * tau);
};
