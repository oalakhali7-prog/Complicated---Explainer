#!/usr/bin/env bash
# Contact sheet: frames at scene boundaries (+0.5 s) and mid-scene points.
set -euo pipefail
IN=$1; OUT=${2:-${IN%.mp4}_contact-sheet.jpg}
TMP=$(mktemp -d)
# Override with TIMES="0.5 3 ..." (24 values) for other videos; default is the microwave cut.
if [ -n "${TIMES:-}" ]; then read -ra TIMES <<< "$TIMES"; else
TIMES=(0.5 3.0 5.2 6.3 10.5 14.5 16.1 21.0 26.5 27.9 31.0 36.0 40.5 42.2 46.5 52.0 53.7 56.0 59.5 60.9 65.5 69.0)
fi
i=0
for t in "${TIMES[@]}"; do
  ffmpeg -v error -ss "$t" -i "$IN" -frames:v 1 -vf "scale=270:480,drawtext=text='${t}s':x=8:y=8:fontsize=22:fontcolor=white:box=1:boxcolor=black@0.6" "$TMP/$(printf %03d $i).jpg"
  i=$((i+1))
done
ffmpeg -v error -y -pattern_type glob -i "$TMP/*.jpg" -vf "tile=8x3:padding=6:color=0x111111" -frames:v 1 "$OUT"
rm -r "$TMP"; echo "$OUT"
