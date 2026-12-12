"""Audio-tag parser shared by the TTS adapter and the aligner.

parse(text)      -> list of segments for synthesis:
                    {"type": "pause", "seconds": float}
                    {"type": "speech", "speed": float, "parts": [(text, phonemes|None), ...]}
spoken_text(text) -> the narration with all tags removed (what captions show).
"""
import re

TAG = re.compile(r"\[(pause)\s+([0-9.]+)\]|\[(slow|fast)\]|\[(speed)\s+([0-9.]+)\]|\[([^\]]+)\]\(/([^/]+)/\)")
SPEEDS = {"slow": 0.9, "fast": 1.1}
PARA_PAUSE = 0.35
SENT_END = re.compile(r"(?<=[.?!])\s+")


def spoken_text(text: str) -> str:
    text = re.sub(r"\[([^\]]+)\]\(/[^/]+/\)", r"\1", text)
    text = re.sub(r"\[(pause\s+[0-9.]+|slow|fast|speed\s+[0-9.]+)\]", "", text)
    return re.sub(r"[ \t]+", " ", text)


def parse(text: str):
    segs = []
    paragraphs = [p.strip() for p in re.split(r"\n\s*\n", text.strip()) if p.strip()]
    for pi, para in enumerate(paragraphs):
        pending_speed = None
        cur = {"type": "speech", "speed": 1.0, "parts": []}

        def flush():
            nonlocal cur
            if any(t.strip() for t, _ in cur["parts"]):
                segs.append(cur)
            cur = {"type": "speech", "speed": 1.0, "parts": []}

        def add_text(s: str):
            nonlocal pending_speed
            # A speed tag covers text up to the end of the next sentence.
            while s:
                if pending_speed is not None:
                    m = SENT_END.search(s)
                    head, s = (s[: m.start()], s[m.end():]) if m else (s, "")
                    if cur["parts"] and any(t.strip() for t, _ in cur["parts"]) and cur["speed"] != pending_speed:
                        flush()
                    cur["speed"] = pending_speed
                    cur["parts"].append((head, None))
                    if m:
                        flush(); pending_speed = None
                else:
                    if cur["speed"] != 1.0:
                        flush()
                    cur["parts"].append((s, None)); s = ""

        pos = 0
        for m in TAG.finditer(para):
            add_text(para[pos:m.start()])
            pos = m.end()
            if m.group(1):
                flush(); segs.append({"type": "pause", "seconds": float(m.group(2))})
            elif m.group(3):
                flush(); pending_speed = SPEEDS[m.group(3)]
            elif m.group(4):
                flush(); pending_speed = max(0.8, min(1.2, float(m.group(5))))
            else:
                if pending_speed is not None:
                    cur["speed"] = pending_speed
                cur["parts"].append((m.group(6), m.group(7)))
        add_text(para[pos:])
        flush()
        if pi < len(paragraphs) - 1 and not (segs and segs[-1]["type"] == "pause"):
            segs.append({"type": "pause", "seconds": PARA_PAUSE})
    return segs


if __name__ == "__main__":
    import sys, json
    t = open(sys.argv[1]).read()
    print(json.dumps(parse(t), indent=1, ensure_ascii=False))
    print(spoken_text(t))
