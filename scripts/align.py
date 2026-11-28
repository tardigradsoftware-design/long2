#!/usr/bin/env python3
"""Script cümleleri ile whisper kelimelerini hizalar. Kullanım: align.py <script_json> <transcript_json> <out_json> [fps]"""
import json, re, sys, difflib
from rapidfuzz import fuzz
script_json, tr_json, out, *rest = sys.argv[1:]
FPS = int(rest[0]) if rest else 30

def norm(s):
    s = s.replace("İ", "i").replace("I", "ı").lower()
    s = re.sub(r"[’'`´]", "", s)
    s = re.sub(r"[^0-9a-zçğıöşü\s]", " ", s)
    return s.split()

sc = json.load(open(script_json))
tr = json.load(open(tr_json))
# script tokenları (cümle indeksiyle)
stoks = []  # (sent_idx, display_word, norm)
for si, s in enumerate(sc["sentences"]):
    for raw in s["t"].split():
        for n in norm(raw) or []:
            stoks.append((si, raw, n))
ttoks = []
for w in tr["words"]:
    for n in norm(w["w"]):
        ttoks.append((w["start"], w["end"], n))
a = [t[2] for t in stoks]; b = [t[2] for t in ttoks]
match = [None] * len(a)  # script idx -> transcript idx
sm = difflib.SequenceMatcher(None, a, b, autojunk=False)
for tag, i1, i2, j1, j2 in sm.get_opcodes():
    if tag == "equal":
        for k in range(i2 - i1): match[i1 + k] = (j1 + k, 1.0)
    elif tag == "replace":
        # blok içinde sıralı bulanık eşleme
        j = j1
        for i in range(i1, i2):
            best = None
            for jj in range(j, min(j2, j + 3)):
                r = fuzz.ratio(a[i], b[jj]) / 100
                if r >= 0.7 and (best is None or r > best[1]): best = (jj, r)
            if best: match[i] = best; j = best[0] + 1
# eşleşmeyenleri komşular arasında enterpole et
dur = tr.get("duration") or (ttoks[-1][1] if ttoks else 0)
times = [None] * len(a)
for i, m in enumerate(match):
    if m: times[i] = (ttoks[m[0]][0], ttoks[m[0]][1])
known = [i for i, t in enumerate(times) if t]
for i in range(len(a)):
    if times[i]: continue
    l = max([k for k in known if k < i], default=None); r = min([k for k in known if k > i], default=None)
    lo = times[l][1] if l is not None else 0.0
    hi = times[r][0] if r is not None else dur
    gl = i - (l if l is not None else -1); gr = (r if r is not None else len(a)) - i
    step = (hi - lo) / (gl + gr) if (gl + gr) else 0
    times[i] = (round(lo + step * (gl - 1), 3), round(lo + step * gl, 3))
fr = lambda t: int(round(t * FPS))
sents = []; low = []
for si, s in enumerate(sc["sentences"]):
    idx = [i for i, t in enumerate(stoks) if t[0] == si]
    conf = sum(match[i][1] if match[i] else 0 for i in idx) / max(1, len(idx))
    words = [{"w": stoks[i][1], "startFrame": fr(times[i][0]), "endFrame": fr(times[i][1]), "matched": bool(match[i])} for i in idx]
    st, en = (fr(times[idx[0]][0]), fr(times[idx[-1]][1])) if idx else (0, 0)
    sents.append({"i": s["i"], "t": s["t"], "startFrame": st, "endFrame": en, "conf": round(conf, 3), "words": words})
    if conf < 0.9: low.append(s["i"])
overall = sum(s["conf"] * len(s["words"]) for s in sents) / max(1, len(stoks))
res = {"id": sc["id"], "fps": FPS, "durationFrames": fr(dur), "conf": round(overall, 3), "lowConf": low, "sentences": sents}
json.dump(res, open(out, "w"), ensure_ascii=False, indent=1)
print(f"align: güven {overall:.3f}" + (f" UYARI düşük cümleler: {','.join(low)}" if low else ""))
