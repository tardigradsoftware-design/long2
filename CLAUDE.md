# long2 – Kod tabanlı uzun video stüdyosu

Amaç: 200 Türkçe senaryodan (VID_001–VID_200) yatay 1920x1080, 30 fps videoları Remotion ile üretmek.
Girdi: `data/scripts/<ID>.json` (Excel'den), `audio/<ID>_uzun.mp3` (TTS). Video başına değişen tek şey: `work/<ID>/plan.json`.

## Komutlar
- `npm run data` – Excel → `data/scripts/*.json` + `data/index.json`
- `npm run audio -- <ID>` – normalize + whisper + hizalama
- `npm run draft -- <ID>` – otomatik `plan.draft.json`
- `npm run validate -- <ID>` – plan doğrulama
- `npm run make -- <ID> [--from=adım]` – tüm hat (state: `work/<ID>/state.json`)
- `npm run publish -- <ID>` – teslim (R2 veya `render/<ID>` dalı)
- `npm run typecheck`

## Harita
`src/{components,scenes,plan,theme}` · `scripts/` · `assets/{sfx,music,fonts}` · `data/` · `audio/` · `work/<ID>/` · `out/` · `docs/`

## Kurallar
- Büyük dosyaları (xlsx, out/, audio/, loglar) tam okuma; jq/head kullan. Loglar `work/<ID>/logs/` altına.
- Önizleme yok: kalite kontrol kontakt sayfasından (video başına tek PNG).
- Her faz sonunda commit + push. Ayrıntı: `docs/` (gerektiğinde oku).
