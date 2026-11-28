# Render mimarisi ve limitler
- **Yol**: Remotion programatik API (`@remotion/bundler` + `@remotion/renderer`), Chromium (`/opt/pw-browsers/chromium`), `gl=swangle` (GPU yok → yazılım WebGL).
- **Parçalı & devam edilebilir**: sessiz parçalar `work/<ID>/chunks/`, manifest girdi hash'ine bağlı; ffmpeg concat → mux (aac 192k, faststart).
- **Ayarlar**: `--scale=2` (3840x2160, kompozisyon 1920x1080 kalır), `--chunk=900`, `--concurrency=3`, `--crf=18`. fps ve boyut `plan.format` (24/25/30/60; 1920x1080, 1080x1920, …).
- **Dikey (1080x1920)**: sahneler 1920x1080 tuvalde çizilir ve genişliğe ölçeklenip dikeyde ortalanır (arka plan/efektler tam kadraj). Gerçek dikey yeniden yerleşim yok — sınırlama.
- **Hız**: bkz. `docs/BENCHMARK.md` (ölçülü). CPU render; 3D/blur ağır sahneler daha yavaş. Kalite sessizce düşürülmez; yavaşlık raporlanır.
- **Önizleme yok**: kalite kontrol still/kontakt sayfaları (`npm run stills -- <ID> [--transitions]`) + `npm run qc`.
