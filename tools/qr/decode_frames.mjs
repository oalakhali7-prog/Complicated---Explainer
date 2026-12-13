// Decodes the QR code from frames of the rendered video. Usage:
// node tools/qr/decode_frames.mjs output/x.mp4 3.9 42.9 51.0 ...
import jsQR from "jsqr";
import { execFileSync } from "node:child_process";
const [file, ...times] = process.argv.slice(2);
const W = 1080, H = 1920;
let ok = true;
for (const t of times) {
  const raw = execFileSync("ffmpeg", ["-v", "error", "-ss", t, "-i", file, "-frames:v", "1", "-f", "rawvideo", "-pix_fmt", "rgba", "-"], { maxBuffer: W * H * 4 + 1024 });
  const res = jsQR(new Uint8ClampedArray(raw.buffer, raw.byteOffset, W * H * 4), W, H);
  console.log(`${t.padStart(5)} s  ${res ? `DECODES "${res.data}"` : "no code found"}`);
  ok &&= !!res;
}
process.exit(ok ? 0 : 1);
