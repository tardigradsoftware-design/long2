# Bir sonraki videoyu isteme prosedürü

**Kullanıcı yalnızca şunu verir:** (1) video ID'si ya da TTS metni, (2) ses dosyası (`uzun sesler` klasöründe `VID_xxx_uzun.mp3` veya yeni dosya), (3) gerekirse konu/amaç.
Komut: `/video VID_014` veya `/video VID_010-VID_020` (aralıkta her ID ayrı alt ajan).

Yeni (Excel dışı) metin geldiyse: `data/scripts/<ID>.json` oluşturulur (`{id,endScreenId,text,sentences[{i:"s1",t}],hook,titleShort}` — `splitSentences` kullanın) ve `audio/<ID>_uzun.mp3` konur.

## Claude'un yaptığı (kullanıcı müdahalesi yok)
`audio` → `analyze` → `draft` → plan rafine (tek dosya: `work/<ID>/plan.json`) → `validate` → `make --from=validate` → kontakt sayfası denetimi → `qc` → `publish`.
Ayrıntı: `.claude/skills/video/SKILL.md`. Sahne sözleşmesi: `docs/SCENE-KINDS.md`.

## Önkoşullar (bir kez)
- Whisper modeli `/opt/whisper` (veya `WHISPER_MODEL`): `huggingface.co` izni gerekir.
- Teslim: R2 değişkenleri (`R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET`) **veya** `render/<ID>` dalına push izni.
- Remotion lisansı (3+ kişilik şirketlerde ücretli) kullanıcı tarafından teyit edilmeli.

## Çıktılar
`out/<ID>.mp4` · `<ID>_thumb.png` (1280×720) · `<ID>_contact.jpg` · `<ID>_chapters.txt` · `<ID>_endscreen.txt` · `work/<ID>/{alignment,plan,qc,render}.json`
