// Render selected frames as stills with one bundle. Usage:
// node tools/render/stills.mjs <outDir> <scale> <frame> [frame...]
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
import fs from "node:fs";

const [outDir, scale, ...rest] = process.argv.slice(2);
// optional --comp=<id> (default Microwave)
const compArg = rest.find((a) => a.startsWith("--comp="));
const compId = compArg ? compArg.slice(7) : "Microwave";
const frames = rest.filter((a) => !a.startsWith("--"));
fs.mkdirSync(outDir, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const browserExecutable = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const chromiumOptions = { gl: "angle" };
const composition = await selectComposition({ serveUrl, id: compId, browserExecutable, chromiumOptions, inputProps: {} });
for (const fr of frames) {
  const t0 = Date.now();
  await renderStill({ serveUrl, composition, frame: Number(fr), output: path.join(outDir, `f${String(fr).padStart(4, "0")}.jpg`), imageFormat: "jpeg", jpegQuality: 85, scale: Number(scale), browserExecutable, chromiumOptions });
  console.log(fr, Date.now() - t0, "ms");
}
