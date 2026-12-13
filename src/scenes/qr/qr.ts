import data from "./qrdata.json";

export const N = data.size; // 29
export const TEXT = data.text;
export const QZ = 4; // quiet zone in modules (white border)
export const isDark = (r: number, c: number) => data.modules[r][c] === "1";
/** F finder, T timing, I format, A alignment, D message, E backup, R remainder */
export const roleOf = (r: number, c: number) => data.roles[r][c];
export const isFinder = (r: number, c: number) => roleOf(r, c) === "F";
export const CELLS: [number, number][] = [];
for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) CELLS.push([r, c]);
