# Mimari

Girdi: `data/scripts/<ID>.json` (TTS metni, Excel'den), `audio/<ID>_uzun.mp3` (gerçek ses). Çıktı: `out/<ID>.mp4`.
**Video başına değişen tek şey `work/<ID>/plan.json`'dur.** Kod yeniden yazılmaz.

## Veri akışı
```
xlsx ─parse-xlsx─▶ data/scripts/<ID>.json ─┐
mp3 ─audio.ts (loudnorm, whisper tr, align.py)─▶ work/<ID>/alignment.json (kelime/cümle kareleri, güven)
                         └─analyze-audio─▶ work/<ID>/audio.json (duraklama, vurgu, sessizlik)
draft.ts (anlam işaretleri → sahne grupları) ─▶ plan.draft.json ─(Claude rafine eder)─▶ plan.json
validate.ts ▶ mix.ts (anlatım + SFX + müzik, -14 LUFS) ▶ stills.ts (kontakt sayfası) ▶ render.ts (parçalı)
▶ qc.ts ▶ extras.ts (kapak, bölümler, bitiş ekranı) ▶ publish.ts        (hepsini `make.ts` sürer)
```

## Zamanlama modeli (kritik)
- Süre **gerçek sesten** gelir: `alignment.durationFrames`. Metin süresi tahmini kullanılmaz.
- Sahne *k*, kendi ilk cümlesinin başladığı kare `start_k`'da "anlatım başlangıcı"na sahiptir.
- Geçiş, anlatım başlamadan **bitecek** şekilde önceye yerleşir: sahne *k* `[start_k − lead_k, start_{k+1}]` aralığını kaplar
  (`lead_k` = giriş geçişinin kare süresi). `TransitionSeries` toplamı = Σ(uzunluk) − Σ(geçiş) = ses süresi (validate bunu doğrular).
- Sahne bileşeninde yerel kare 0 = geçişin başladığı an (gelen sahne hemen görünür ve girişini oynar);
  kelime kareleri `lead` kadar kaydırılarak verilir → anlatımla senkron.

## Modüller (`src/`)
| Klasör | İçerik |
|---|---|
| `core/` | `ease` (küratörlü easing/spring), `design` (11 stil), `context` (StyleProvider, font yükleme) |
| `typography/` | SplitText, KineticWords (anlatıma kilitli), Subtitles (karaoke), Highlight (roughjs), CinematicTitle, EditorialHeadline, RotatingText, TextMask, TextMorph, Label |
| `transitions/` | 8 özgün sunum (iris, slice, shapeWipe, glitch, blurZoom, lightSweep, perspectiveFlip, split) + Remotion fade/wipe |
| `camera/` | Camera (push/pull/pan/tilt/drift + handheld), Parallax, FocusPull |
| `graphics/` | Backgrounds (aurora/grid/dots/paper), ParticleField, LineDraw, ShapeMorph, Blob, WaveLines, Rings |
| `infographics/` | StatCounter, ProgressBar, BarChart, DonutChart, Timeline, ProcessFlow, Comparison, BeforeAfter, DataCard (d3-scale/shape) |
| `vector/` | Icon (lucide), Illustrations (CoinStack, ShieldCheck, Magnifier, Hourglass, DocumentStack, AlertTriangle), BrowserMockup/PhoneMockup ("Temsili ekran"), LottieClip, RiveClip |
| `fx/` | Grain, Vignette, Scanlines, LightRays, Glow, ChromaticAberration, GlitchBurst |
| `three/` | ThreeStage, Coins3D, FloatingShapes3D, Bars3D (WebGL, yazılım render) |
| `pixi/` | PixiLayer (ticker kapalı, kare başına elle render) |
| `motion/` | `useGsap` (paused timeline + seek) |
| `scenes/` | 14 sahne türü (`kinds.tsx`), TechCheck |
| `plan/` | zod şeması (tek doğruluk kaynağı) |
| `audio/`, `fixtures/` | hizalama tipleri, sentetik hizalama, SHOWCASE fixture |
| `Video.tsx` | plan + hizalama → TransitionSeries, altyazı, son-işlem |

## Neden böyle?
- **Saf DOM/CSS/SVG geçişler**: `@remotion/effects` ve `HtmlInCanvas` tabanlı geçişler Chrome'un deneysel *Canvas Draw Element* bayrağını ister; bu VM'de kapalı. Stabilite için kullanılmadı.
- **Kare-deterministik**: hiçbir bileşen gerçek zamana/Math.random'a bağlı değildir (`rand(seed)`, noise, `seek`). Parçalı render bu yüzden birleştirilebilir.
- **Sunumlar geçiş dışında şeffaf**: `pass(p)` ile p∈{0,1} iken DOM çoğaltılmaz (3D/Pixi sahnelerini korur).
