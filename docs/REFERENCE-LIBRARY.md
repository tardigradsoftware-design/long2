# Referans kütüphanesi (değerlendirilen araçlar)

| Araç | Sürüm | Lisans | Karar | Not |
|---|---|---|---|---|
| remotion + @remotion/* | 4.0.547 (hepsi sabit) | **Remotion Company License** | Kullanıldı | Küçük ekipler/bireyler için ücretsiz; **3+ çalışanlı şirketler ücretli lisans gerektirir** → kullanıcı kontrol etmeli |
| @remotion/three + three + @react-three/fiber | 0.187 / 9.8 | MIT | Kullanıldı | Yazılım WebGL (swangle) ile çalışıyor |
| pixi.js | 8.23 | MIT | Kullanıldı | ticker kapalı, kare başına render |
| gsap | 3.15 | GSAP "no charge" lisansı | Kullanıldı (`useGsap`) | Kareyi `seek` ile sürer; lisansı (rakip no-code görsel araç yapmama) kullanıcı gözden geçirmeli |
| d3-scale/shape (+d3) | 4 / 3 | ISC | Kullanıldı | Grafikler özel SVG |
| roughjs | 4.6 | MIT | Kullanıldı | El çizimi vurgu |
| lucide-react | 1.x | ISC/Apache-2.0 | Kullanıldı | |
| lottie-web + @remotion/lottie | 5.13 | MIT / Remotion | Kullanıldı | Test: elle yazılmış bounce.json |
| @rive-app/canvas + @remotion/rive | 2.55 | MIT / Remotion | Sarmalayıcı hazır, **test edilmedi** | `.riv` varlığı yok |
| @remotion/captions | 4.0.547 | MIT | Kuruldu; altyazı kendi hizalamamızdan | |
| @remotion/transitions | 4.0.547 | Remotion | Kullanıldı (TransitionSeries, fade, wipe) | blurSlide/crossZoom/filmBurn… HtmlInCanvas ister → kullanılmadı |
| @remotion/effects, @remotion/light-leaks | 4.0.547 | Remotion | Kuruldu, **deneysel** | Chrome "Canvas Draw Element" bayrağı gerekir; kendi `fx/` modülümüz var |
| @remotion/noise, shapes, paths, motion-blur, layout-utils, media-utils, fonts, animation-utils, zod-types | 4.0.547 | MIT/Remotion | Kullanıldı | |
| @remotion/player | 4.0.547 | Remotion | Kuruldu | Bu VM'de açılamaz (önizleme yok) |
| motion (framer), recharts | — | MIT | **Kaldırıldı** | Gerçek zamanlı/kendi zamanlayıcılı → kare-deterministik render ile uyumsuz |
| @remotion/skia, @remotion/gif | — | — | Kurulmadı | Gerek yok (canvas/Pixi/SVG yeterli) |
| faster-whisper | pip | MIT | Kullanıldı | **Model yok** (aşağıya bakın) |
| rapidfuzz, numpy, scipy | pip | MIT/BSD | Kullanıldı | |
| Remotion Agent Skills (`npx skills add remotion-dev/skills`) | — | — | **Kurulamadı** | github.com engelli; yerine `.claude/skills/video/SKILL.md` yazıldı |

## Engellenen alan adları (kullanıcı Custom allowlist'e ekleyebilir)
`prompt-motion.com`, `huggingface.co` (+ model dosyası CDN'leri), `github.com`/`raw.githubusercontent.com` (içerik), `www.remotion.dev`, `gsap.com`, `threejs.org`, `pixijs.com`.
Erişilebilen: `registry.npmjs.org`, `pypi.org`, `api.github.com`. Whisper için **en kritik olan `huggingface.co`**.

## Varlık araştırması
`assets/registry.json` + `npm run assets -- verify`. Dış varlık yalnızca kayıtlı ve lisansı izinliyse kullanılır; QC bunu denetler.
Çevrimdışı kısıt nedeniyle fotoğraf/video araması yapılamaz (Openverse/Wikimedia/Unsplash erişimi test edilmedi/engelli olabilir); varsayılan strateji **kodla üretilen özgün grafiklerdir**.
