"""Word timings from the actual narration via local ASR (sherpa-onnx zipformer
transducer token timestamps), then mapped onto the exact script words.
Usage: python tools/align/align.py work/voice16k.wav work/script.txt work/words.json"""
import sys, json, re, difflib, pathlib, wave
import numpy as np, sherpa_onnx

ROOT = pathlib.Path(__file__).resolve().parents[2]
M = ROOT / "tools/align/models/sherpa-onnx-zipformer-en-2023-06-26"
wav_path, script_path, out_path = sys.argv[1:4]

rec = sherpa_onnx.OfflineRecognizer.from_transducer(
    encoder=str(M / "encoder-epoch-99-avg-1.onnx"), decoder=str(M / "decoder-epoch-99-avg-1.onnx"),
    joiner=str(M / "joiner-epoch-99-avg-1.onnx"), tokens=str(M / "tokens.txt"), num_threads=4)
with wave.open(wav_path) as w:
    sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
dur = len(x) / sr

# Decode in ~windows split on silences to keep the model in its comfort zone.
frame = int(0.02 * sr); e = np.array([np.sqrt(np.mean(x[i:i+frame]**2)) for i in range(0, len(x)-frame, frame)])
silent = e < 0.01
cuts = [0]; run = 0
for i, s in enumerate(silent):
    run = run + 1 if s else 0
    if run == 12 and (i * frame - cuts[-1]) > 6 * sr:  # >=240ms silence, segment >=6s
        cuts.append((i - 6) * frame)
cuts.append(len(x))
asr = []  # (word, start, end)
for a, b in zip(cuts[:-1], cuts[1:]):
    st = rec.create_stream(); st.accept_waveform(sr, x[a:b]); rec.decode_stream(st)
    r = st.result; toks, ts = r.tokens, r.timestamps
    off = a / sr; cur = None
    for i, (t, s) in enumerate(zip(toks, ts)):
        if t.startswith(("▁", " ")) or cur is None:
            if cur: asr.append(cur)
            cur = [t.lstrip("▁ "), off + s, off + s]
        else:
            cur[0] += t
        cur[2] = off + (ts[i+1] if i + 1 < len(ts) else s + 0.25)
    if cur: asr.append(cur)
# token ends: next token start; for word end use next word start minus gap cap
for i in range(len(asr)):
    nxt = asr[i+1][1] if i + 1 < len(asr) else dur
    asr[i][2] = min(nxt, asr[i][1] + max(0.12, 0.09 * len(asr[i][0]) + 0.08))

sys.path.insert(0, str(ROOT / "tools/tts"))
from tags import spoken_text  # audio tags are not spoken words
script_words = re.findall(r"[A-Za-z0-9'’.,?!;:-]+", spoken_text(pathlib.Path(script_path).read_text()))
norm = lambda w: re.sub(r"[^a-z0-9]", "", w.lower().replace("’", "'"))
sw = [norm(w) for w in script_words]; aw = [norm(w[0]) for w in asr]
sm = difflib.SequenceMatcher(a=sw, b=aw, autojunk=False)
times = [None] * len(sw); report = []
for op, i1, i2, j1, j2 in sm.get_opcodes():
    if op == "equal":
        for k in range(i2 - i1): times[i1+k] = (asr[j1+k][1], asr[j1+k][2])
    else:
        report.append(f"{op}: script={script_words[i1:i2]} asr={[w[0] for w in asr[j1:j2]]}")
        if j2 > j1:  # spread the ASR span over the script words
            s0, s1 = asr[j1][1], asr[j2-1][2]
            n = i2 - i1
            lens = [max(1, len(sw[i1+k])) for k in range(n)]; tot = sum(lens); acc = s0
            for k in range(n):
                d = (s1 - s0) * lens[k] / tot; times[i1+k] = (acc, acc + d); acc += d
# remaining gaps (deletions): interpolate between neighbours
for i in range(len(times)):
    if times[i] is None:
        j = i
        while j < len(times) and times[j] is None: j += 1
        s0 = times[i-1][1] if i else 0.0
        s1 = times[j][0] if j < len(times) else dur
        n = j - i
        for k in range(n): times[i+k] = (s0 + (s1-s0)*k/n, s0 + (s1-s0)*(k+1)/n)
# Snap to measured silences: ASR tends to place a word's first token inside the
# pause before it. A word may not start inside a silence or end inside one.
sil = []; run_start = None
for i, q in enumerate(e < 0.006):
    if q and run_start is None: run_start = i
    if (not q or i == len(e) - 1) and run_start is not None:
        if (i - run_start) * 0.02 >= 0.15: sil.append((run_start * 0.02, i * 0.02))
        run_start = None
snapped = 0
for k, (a, b) in enumerate(times):
    for s0_, s1_ in sil:
        if s0_ <= a < s1_: a = s1_; snapped += 1
        if s0_ < b <= s1_ and b - s0_ < s1_ - a: b = s0_
    if b <= a: b = a + 0.12
    times[k] = (a, b)
print(f"silences {len(sil)}, word starts snapped {snapped}")
out = [{"word": w, "start": round(t[0], 3), "end": round(t[1], 3)} for w, t in zip(script_words, times)]
pathlib.Path(out_path).write_text(json.dumps(out, indent=1))
exact = sum(1 for op in sm.get_opcodes() if op[0]=="equal" for _ in range(op[2]-op[1]))
print(f"duration {dur:.2f}s, script words {len(sw)}, asr words {len(aw)}, exact matches {exact}")
print("\n".join(report))
