import { isDark, roleOf } from "./qr";
import { Q } from "./theme";
import { CellStyle } from "./QRGrid";

/** Colour a module by its real role: message (amber), backup (teal), structure (ink). k = tint strength 0..1. */
export const roleCell = (r: number, c: number, kMsg: number, kBackup: number): CellStyle => {
  const role = roleOf(r, c), dark = isDark(r, c);
  if (role === "D" && kMsg > 0) return dark ? { fill: mix(Q.ink, "#d98a1c", kMsg) } : { fill: Q.msg, opacity: 0.42 * kMsg };
  if ((role === "E" || role === "R") && kBackup > 0) return dark ? { fill: mix(Q.ink, "#1c9c8d", kBackup) } : { fill: Q.backup, opacity: 0.38 * kBackup };
  return dark ? { fill: Q.ink } : null;
};

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mix = (a: string, b: string, k: number) => {
  const A = hex(a), B = hex(b);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(",")})`;
};
