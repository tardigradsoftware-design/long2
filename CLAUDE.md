# long2 – Kod tabanlı video üretim motoru (Remotion)

Amaç: Türkçe uzun anlatımlı (TTS) videoları (VID_001–VID_200) kod ile, yatay 1920x1080 (dikey/4K destekli) üretmek.
Girdi: `data/scripts/<ID>.json`, `audio/<ID>_uzun.mp3`. **Video başına değişen tek şey `work/<ID>/plan.json`.** İş akışı: `/video <ID>` (`.claude/skills/video/SKILL.md`).

## Komutlar
`npm run data|audio|analyze|draft|validate|mix|stills|render|qc|extras|publish -- <ID>` · `npm run make -- <ID> [--from=adım]` · `npm test` · `npm run selftest [-- --full]` · `npm run typecheck`
`stills -- <ID> [--transitions]` kontakt sayfası · `render -- <ID> --scale=2 (4K) --force` · `assets -- verify`

## Harita
`src/{core,typography,transitions,camera,graphics,infographics,vector,fx,three,pixi,motion,scenes,plan,audio,fixtures}` · `scripts/` · `assets/{fonts,sfx,music,lottie,rive,registry.json}` · `data/` · `audio/` · `work/<ID>/` · `out/` · `docs/` · `tests/`

## Kurallar
- Büyük dosyaları (xlsx, out/, audio/, loglar, node_modules) tam okuma; jq/head. Loglar `work/<ID>/logs/` (Read yasak).
- Önizleme yok: kalite kontrol kontakt sayfası (video başına TEK görüntü) + `qc`. QC geçmeden "bitti" deme.
- Anlatım sesi değiştirilmez; süre gerçek sesten. Hareket kare-deterministik olmalı (gerçek zaman/Math.random yok).
- Her faz sonunda commit + push. Ayrıntı: `docs/` (ARCHITECTURE, SCENE-KINDS, STYLE-GUIDE, RENDERING, MOTION-PRINCIPLES, REFERENCE-LIBRARY, PRODUCTION).
