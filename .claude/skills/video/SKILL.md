---
name: video
description: Uzun anlatımlı (TTS) videoyu kod tabanlı stüdyoda üretir. Kullanım /video VID_014 veya /video VID_010-VID_020. Ses + metin zaten var; sahne planını Claude yazar.
---

# /video <ID | ID-ID>

Yalnızca `work/<ID>/plan.json` değişir. Kod yeniden yazılmaz. Büyük dosyaları (xlsx, audio/, out/, loglar) okuma.
Aralık verildiyse her ID'yi ayrı bir alt ajanda çalıştır; ana bağlamda yalnızca tek satırlık sonuç tut.

## Akış
1. `npm run audio -- <ID>` → ses normalize + whisper + hizalama (varsa atlar). `npm run analyze -- <ID>`.
   - Ses yoksa: Drive "uzun sesler"den `audio/<ID>_uzun.mp3` indir. Whisper modeli yoksa DUR, kullanıcıya `huggingface.co` iznini söyle.
2. `npm run draft -- <ID>` → `work/<ID>/plan.draft.json`.
3. **Yalnızca** `data/scripts/<ID>.json` ve `plan.draft.json` dosyalarını oku. Konuyu anla (docs/STYLE-GUIDE.md): stil seç, her sahnenin görsel metaforunu belirle.
4. Planı rafine et → `work/<ID>/plan.json` (Edit ile; tüm `_todo` alanlarını kısa ekran metniyle doldur, ≤12 kelime). Sahne tipleri/props: `docs/SCENE-KINDS.md`.
   Kurallar: sahne 4–9 sn · ardışık aynı tür yok · ≥4 farklı tür · her sahnenin görsel nedeni olmalı · süreç→process, sayı→data, karşılaştırma→comparison, sorun→problem, çözüm→solution, arayüz adımı→mockup (logo yok, "Temsili ekran").
5. `npm run validate -- <ID>` → 0 hata olana kadar düzelt (uyarılara bak).
6. `npm run make -- <ID> --from=validate --no-publish` (mix, stills, render, qc, extras).
7. `work/<ID>/contact.jpg` ve `contact_transitions.jpg` aç (video başına TEK görüntü). Sorun varsa yalnızca o sahnenin planını/props'unu düzelt, `--from=stills`.
   Tek kare gerekiyorsa: `npx tsx scripts/stills.ts <ID>` sonrası ilgili jpg.
8. `npm run qc -- <ID>` GEÇMEDEN bitti deme. Sonra `npm run publish -- <ID>` (R2 yoksa `render/<ID>` dalı: **önce kullanıcıdan izin al**).
9. Kısa rapor: süre, boyut, render süresi, QC sonucu, bağlantı/konum.

## Hatırlatmalar
- Anlatım sesi DEĞİŞTİRİLMEZ. Süre gerçek sesten gelir.
- Render uzun sürer: arka planda çalıştır, parçalar devam edilebilir (`--from=render` güvenle yeniden çalışır).
- Ayrıntı: docs/ARCHITECTURE.md · RENDERING.md · MOTION-PRINCIPLES.md · REFERENCE-LIBRARY.md
