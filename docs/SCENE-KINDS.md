# Sahne türleri ve `props` sözleşmesi

Plan sahnesi: `{id, kind, from:"s4", to:"s5", props, camera?, background?, transition?, sfx[], emphasize[]}`. **Uzun metin yazmayın**; anlatım cümleleri `from/to` ile referanslanır. Ekran metni ≤ 12 kelime.

| kind | Ne zaman | props | Metafor |
|---|---|---|---|
| `open` | açılış/hook | `title`, `kicker?`, `size?` | sinematik başlık + ışık huzmesi |
| `kinetic` | anlatıyı kelime kelime vurgulamak | – (`emphasize` kullan) | kelimeler sesle belirir |
| `process` | adımlı süreç | `title?`, `steps[{title,sub?,icon?(lucide adı)}]`, `stepFrames?` | numaralı kartlar + oklar, aktif adım anlatımı izler |
| `data` | sayı/oran/dağılım | `variant: counter\|bars\|donut\|progress\|cards` + `value,suffix,label` / `data[{label,value}]` / `items` | sayaç, grafik, halka |
| `comparison` | iki yol/yanlış-doğru | `title?`, `left{title,items[]}`, `right{...}` | kırmızı ✕ / yeşil ✓ sütunlar |
| `timeline` | zaman içinde olaylar | `title?`, `events[{title,sub?}]` | çizilen çizgi + düğümler |
| `mockup` | portal/arayüz adımı | `url?`, `query?`, `title?`, `rows[{a,b,tag?}]`, `callout?`, `device?: phone` | temsili tarayıcı/telefon ("Temsili ekran" etiketi; logo yok) |
| `problem` | risk/kayıp/uyarı | `title`, `sub?`, `illustration: alert\|hourglass`, `glitchAt?` | kırmızı vinyet + glitch |
| `solution` | çözüm/güvence | `title`, `items[]` | kalkan + onay listesi |
| `reveal` | büyük açıklama/sonuç | `title`, `kicker?`, `sub?` | degrade metin + halkalar |
| `illustration` | somut nesne anlatımı | `illustration: coins\|document\|magnifier\|hourglass\|shield\|alert`, `title`, `sub?` | özgün SVG |
| `editorial` | dergi stili başlık | `no?`, `title`, `deck?` | serif manşet |
| `minimal` | sade cümle, nefes | `title?` | tek satır, bol boşluk |
| `cta` | kapanış/abone | `title?`, `button?`, `endScreen?` | düğme + bitiş ekranı güvenli alanları |

Kamera: `push pull panLeft panRight tiltUp tiltDown drift static` (+`amount`, `handheld`). Geçiş: `fade wipe iris slice shapeWipe glitch blurZoom lightSweep perspectiveFlip split`.
SFX: `whoosh swish click pop tick thud chime blip flip`; `at: "start" | "wN" | kare`.
Yeni sahne türü: `SCENE_KINDS` (plan/schema.ts) + `kinds.tsx` + `SCENES` kaydı + bu tablo + `validate.ts` zorunlu alanlar.
