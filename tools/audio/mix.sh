#!/usr/bin/env bash
# Voice + bed -> two-pass loudnorm (-15 LUFS, -1.5 dBTP). Usage: tools/audio/mix.sh <duration_s> <out.wav> [bed_gain]
set -euo pipefail
DUR=$1; OUT=$2; G=${3:-0.25}
ffmpeg -v error -y -i work/voice.wav -i work/bed.wav -filter_complex "[0]aresample=48000,pan=stereo|c0=c0|c1=c0,apad=whole_dur=$DUR[v];[1]volume=$G[b];[v][b]amix=inputs=2:normalize=0:duration=longest,atrim=0:$DUR" work/premix.wav
J=$(ffmpeg -hide_banner -i work/premix.wav -af loudnorm=I=-15:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/{/,/}/p')
MI=$(echo "$J" | python3 -c "import json,sys;d=json.load(sys.stdin);print(f\"measured_I={d['input_i']}:measured_TP={d['input_tp']}:measured_LRA={d['input_lra']}:measured_thresh={d['input_thresh']}:offset={d['target_offset']}\")")
ffmpeg -v error -y -i work/premix.wav -af "loudnorm=I=-15:TP=-1.5:LRA=11:$MI:linear=true" -ar 48000 "$OUT"
ffmpeg -hide_banner -i "$OUT" -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:" | tail -2
