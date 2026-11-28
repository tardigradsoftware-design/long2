# Hareket tasarımı ilkeleri ve araştırma notları

## Kaynak durumu (dürüst not)
- `prompt-motion.com`: **erişilemedi** (ağ allowlist'i 403; arama sonuçlarında da kendi içeriği yok). Bu siteden öğrenilmiş bir teknik yoktur ve iddia edilmez.
- Kullanılan kaynaklar: yüklenen paketlerin kendi API/README'leri (`remotion`, `@remotion/*`, `three`, `gsap`, `pixi.js`, `d3`, `roughjs`), açık kaynak hareket tasarımı ilkeleri (Disney'in 12 prensibi, Material/Apple hareket yönergeleri), Remotion arama sonuçları.
- Erişilemeyen siteler (remotion.dev, gsap.com, threejs.org, pixijs.com, github.com, huggingface.co): `docs/REFERENCE-LIBRARY.md` → "Engellenen alan adları".
- Başka sitelerin animasyonları kopyalanmadı; aşağıdaki teknikler **özgün uygulamalardır**.

## Uygulanan ilkeler → kodda nerede
| İlke | Uygulama |
|---|---|
| Hızlı giriş, yumuşak iniş (ease-out expo) | `core/ease.ts: ease.out`; tüm girişler |
| Kasıtlı easing karakteri (sinematik=inOut, vurgu=snap, oyuncu=back) | stil başına `motion.enter/exit` |
| Takip & örtüşen aksiyon (stagger) | `SplitText stagger`, `ProcessFlow gap` |
| Anticipation/overshoot | `springs.bouncy`, `ease.back` |
| Odak yönlendirme (aktif kelime parlar, geçmiş söner) | `KineticWords` |
| Derinlik hissi (paralaks, odak çekme, katmanlı blur) | `camera/Parallax`, `FocusPull`, `Aurora` |
| Maske ile açılış (metin yukarıdan çıkar) | `SplitText reveal="mask"` |
| Çizilerek anlatım | `LineDraw` (evolvePath), `Highlight` (roughjs), Illustrations draw-in |
| Işık ile geçiş (sahne ışık altında değişir) | `lightSweep`, `LightRays` |
| Hareketin amaca bağlanması | planlayıcı: süreç→ProcessFlow, sayı→StatCounter, karşılaştırma→Comparison, sorun→AlertTriangle/Hourglass+glitch |
| Ritim: sahne 4–9 sn, ardışık aynı tür yok | `draft.ts`, `validate.ts` uyarıları |
| Okunabilirlik > efekt | grain ≤0.12, vignette, altyazı kutusu, güvenli alt boşluk (110px) |
| Anlatımı bölmeyen geçişler | geçiş anlatım başlamadan biter; ≤16 kare |

## Geçiş seçimi (bağlama göre)
Stil → önerilen aileler `core/design.ts: transitions`. Problem sahnesi → `glitch` (teknik/dramatik stillerde), çözüm → `lightSweep/blurZoom`,
arayüz → `perspectiveFlip/wipe`, zaman çizelgesi → `split`. Aynı geçiş art arda kullanılmaz.

## Kaçınılanlar
Slayt gibi statik sahne, rastgele hareket, her sahnede aynı şablon, kenara taşan metin, >12 kelimelik ekran metni, deneysel/kararsız efektler.
