#!/usr/bin/env python3
"""faster-whisper ile Türkçe kelime zamanlı transkript. Kullanım: transcribe.py <wav> <script_json> <out_json>"""
import json, os, sys
wav, script_json, out = sys.argv[1:4]
model_dir = os.environ.get("WHISPER_MODEL", "/opt/whisper")
if not os.path.isdir(model_dir) or not os.listdir(model_dir):
    sys.stderr.write(f"MODEL_YOK: {model_dir} boş/yok. Modeli indirmek için huggingface.co erişimi gerekir "
                     "(ortamın Custom allowlist'ine ekleyin) ya da WHISPER_MODEL ile yerel bir model yolu verin.\n")
    sys.exit(3)
from faster_whisper import WhisperModel
text = json.load(open(script_json))["text"]
model = WhisperModel(model_dir, device="cpu", compute_type="int8", cpu_threads=4)
segs, info = model.transcribe(wav, language="tr", word_timestamps=True,
                              initial_prompt=text[:200], vad_filter=False, beam_size=5)
words = []
for s in segs:
    for w in (s.words or []):
        words.append({"w": w.word.strip(), "start": round(w.start, 3), "end": round(w.end, 3), "prob": round(w.probability, 3)})
json.dump({"language": info.language, "duration": info.duration, "words": words}, open(out, "w"), ensure_ascii=False, indent=1)
print(f"transcript: {len(words)} kelime")
