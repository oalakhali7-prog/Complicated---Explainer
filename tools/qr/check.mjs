// Proves the video's damaged QR codes still decode. Usage: node tools/qr/check.mjs
// Each case paints damaged areas (sampled per pixel) and decodes with jsQR.
import jsQR from "jsqr";
import fs from "node:fs";
import { createRequire } from "node:module";
import { register } from "node:module";
const d = JSON.parse(fs.readFileSync("src/scenes/qr/qrdata.json", "utf8"));
const dmg = await import(process.env.DAMAGE_JS ?? "../../work/qr-code/damage.mjs");
const PX = 10, QZ = 4, N = d.size, W = (N + 2 * QZ) * PX;
const render = (hit, fill) => {
  const img = new Uint8ClampedArray(W * W * 4);
  for (let py = 0; py < W; py++) for (let px = 0; px < W; px++) {
    const x = px / PX - QZ, y = py / PX - QZ, r = Math.floor(y), c = Math.floor(x);
    let v = r >= 0 && c >= 0 && r < N && c < N && d.modules[r][c] === "1" ? 20 : 240;
    if (hit(x, y)) v = fill;
    const o = (py * W + px) * 4; img[o] = img[o + 1] = img[o + 2] = v; img[o + 3] = 255;
  }
  return img;
};
const area = (hit) => { let n = 0; for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (hit(c + 0.5, r + 0.5)) n++; return n; };
const LOST = (dmg.LOST_FROM ?? 0);
const cases = {
  thirty: (x, y) => { const r = Math.floor(y), c = Math.floor(x); return r >= 0 && c >= 0 && r < N && c < N && d.cw[r][c] >= dmg.LOST_FROM && d.cw[r][c] < dmg.LOST_FROM + dmg.LOST_COUNT; },
  tear: (x, y) => dmg.insidePoly(dmg.TEAR, x, y),
  logo: dmg.inLogo,
  damage: (x, y) => dmg.inScratch(x, y) || dmg.inStain(x, y) || dmg.insidePoly(dmg.RIP, x, y),
};
let ok = true;
for (const [name, hit] of Object.entries(cases)) for (const fill of [14, 128, 245]) {
  const res = jsQR(render(hit, fill), W, W);
  const pass = res?.data === d.text; ok &&= pass;
  console.log(`${name.padEnd(7)} fill ${String(fill).padStart(3)}  ${area(hit)} modules (${(100 * area(hit) / (N * N)).toFixed(1)}%)  ${pass ? "DECODES" : "FAILS"}`);
}
process.exit(ok ? 0 : 1);
