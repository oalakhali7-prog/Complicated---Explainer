// Builds the video's real QR code (level H) and the role of every module.
// Writes src/scenes/qr/qrdata.json. Usage: node tools/qr/build.mjs
import QR from "qrcode";
import fs from "node:fs";

export const TEXT = "COMPLICATED THINGS EXPLAINED SIMPLE";
const q = QR.create(TEXT, { errorCorrectionLevel: "H" });
const N = q.modules.size, M = q.modules;
const dark = (r, c) => M.get(r, c) === 1;
const reserved = (r, c) => M.isReserved(r, c);

// Codeword counts for this version/level (ISO 18004 table): v3-H = 2 blocks × (13 data + 22 EC).
const BLOCKS = { 3: [2, 13, 22] }[q.version];
if (!BLOCKS) throw new Error(`no block table for version ${q.version}`);
const [nb, nd, ne] = BLOCKS, dataCw = nb * nd, totalCw = nb * (nd + ne);

const role = Array.from({ length: N }, () => Array(N).fill("?"));
const cwIndex = Array.from({ length: N }, () => Array(N).fill(-1));
const inFinder = (r, c) => (r < 8 && c < 8) || (r < 8 && c >= N - 8) || (r >= N - 8 && c < 8);
for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
  if (!reserved(r, c)) continue;
  role[r][c] = inFinder(r, c) ? "F" : r === 6 || c === 6 ? "T" : r === 8 || c === 8 ? "I" : "A";
}
// Standard placement order: column pairs from the right, zigzag up/down, skipping column 6.
let i = 0, up = true;
for (let c = N - 1; c > 0; c -= 2) {
  if (c === 6) c = 5;
  for (let k = 0; k < N; k++) {
    const r = up ? N - 1 - k : k;
    for (const cc of [c, c - 1]) {
      if (reserved(r, cc)) continue;
      const cw = Math.floor(i / 8);
      role[r][cc] = cw < dataCw ? "D" : cw < totalCw ? "E" : "R";
      cwIndex[r][cc] = cw < totalCw ? cw : -1;
      i++;
    }
  }
  up = !up;
}
if (i !== totalCw * 8 + 7) throw new Error(`placed ${i} modules, expected ${totalCw * 8 + 7}`);

const out = {
  text: TEXT, version: q.version, level: "H", mask: q.maskPattern, size: N,
  modules: Array.from({ length: N }, (_, r) => Array.from({ length: N }, (_, c) => (dark(r, c) ? "1" : "0")).join("")),
  roles: role.map((row) => row.join("")),
  codewords: { data: dataCw, backup: nb * ne, blocks: nb },
  // codeword (8-module block) each module belongs to, in placement order; -1 = not data
  cw: cwIndex,
};
fs.writeFileSync("src/scenes/qr/qrdata.json", JSON.stringify(out, null, 1));
const count = (ch) => out.roles.join("").split(ch).length - 1;
console.log(`v${q.version}-H ${N}x${N} mask ${q.maskPattern}; data modules ${count("D")}, backup ${count("E")}, remainder ${count("R")}`);
