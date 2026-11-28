import {Plan} from '../plan/schema';
import {syntheticAlignment} from '../audio/synthetic';

/** Tüm sahne türlerini ve geçişleri gösteren SENTETİK örnek. Gerçek video değildir; kütüphane doğrulaması içindir. */
const S = [
  'Altyapı hazır ve her sahne türü burada.', // s1 open
  'Rakamlar sahneye girer ve sayılır.', // s2 kinetic
  'Tutarlar kuruşu kuruşuna görünür.', // s3 data counter
  'Üç adımda sonuca ulaşırsın.', // s4 process
  'Önce giriş yap sonra sorgula en son çek.', // s5 process cont
  'Yanlış yol ile doğru yol arasındaki fark.', // s6 comparison
  'Zaman geçtikçe hak kaybı büyür.', // s7 problem
  'Çözüm tek bir ekranda toplanır.', // s8 solution
  'Ekranı birlikte inceleyelim.', // s9 mockup
  'Yıllara yayılan bir süreç var.', // s10 timeline
  'Veriler çubuklarla karşılaştırılır.', // s11 data bars
  'Birikimin dağılımı halka grafikte.', // s12 donut
  'Parayı bulduğunda işte o an.', // s13 reveal
  'Küçük kesintiler birikir.', // s14 illustration
  'Sade bir cümle bazen yeter.', // s15 minimal
  'Editoryal başlıklar dergi gibi durur.', // s16 editorial
  'Abone ol ve sonraki videoya geç.', // s17 cta
];
export const showcaseAlignment = syntheticAlignment('SHOWCASE', S, 30, 0.42, 0.5);
const AUTO: Record<string, any[]> = {data: [{at: 'start', name: 'tick'}], problem: [{at: 'start', name: 'blip'}], solution: [{at: 'start', name: 'chime'}], reveal: [{at: 'start', name: 'thud'}], mockup: [{at: 'w2', name: 'click'}]};
const sc = (id: string, kind: any, from: string, to: string, props: any, extra: any = {}) => ({id, kind, from, to, props, sfx: [...(extra.transition ? [{at: 'start', name: 'whoosh', gain: 0.8}] : []), ...(AUTO[kind] ?? [])], emphasize: [], ...extra});
export const showcasePlan: Plan = {
  id: 'SHOWCASE', style: 'premium', format: {width: 1920, height: 1080, fps: 30}, subtitles: {enabled: true, wordsPerPage: 6, box: true},
  scenes: [
    sc('a', 'open', 's1', 's1', {title: 'Video Stüdyosu', kicker: 'Altyapı testi'}),
    sc('b', 'kinetic', 's2', 's2', {}, {transition: {name: 'lightSweep', frames: 16}, emphasize: ['Rakamlar']}),
    sc('c', 'data', 's3', 's3', {variant: 'counter', value: 48250, suffix: ' ₺', label: 'Adına bekleyen tutar'}, {transition: {name: 'iris', frames: 16}}),
    sc('d', 'process', 's4', 's5', {title: 'Üç adım', steps: [{title: 'Giriş yap', sub: 'e-Devlet kapısı', icon: 'LogIn'}, {title: 'Sorgula', sub: 'Üç ekran', icon: 'Search'}, {title: 'IBAN’a çek', sub: 'Kendi hesabın', icon: 'Banknote'}]}, {transition: {name: 'slice', frames: 14}}),
    sc('e', 'comparison', 's6', 's6', {title: 'Fark', left: {title: 'Çoğu kişi', items: ['Tek ekrana bakar', 'Çıkıp gider', 'Para devlete geçer']}, right: {title: 'Sen', items: ['Üç ekranı tarar', 'IBAN tanımlar', 'Parayı çekersin']}}, {transition: {name: 'shapeWipe', frames: 14}}),
    sc('f', 'problem', 's7', 's7', {title: 'Zamanaşımı yaklaşıyor', sub: 'Süre dolmadan işlem yap', illustration: 'hourglass'}, {transition: {name: 'glitch', frames: 12}, emphasize: ['hak', 'kaybı']}),
    sc('g', 'solution', 's8', 's8', {title: 'Tek ekranda çözüm', items: ['Tüm sorgular bir arada', 'Kuruşu kuruşuna', 'Kendi IBAN’ına']}, {transition: {name: 'blurZoom', frames: 16}}),
    sc('h', 'mockup', 's9', 's9', {url: 'portal.ornek.gov', query: 'Şahıs Ödemeleri Sorgulama', title: 'Hizmet Ara', rows: [{a: 'Rapor parası', b: '1.250,00 ₺', tag: 'Bekliyor'}, {a: 'Fazla prim iadesi', b: '860,40 ₺', tag: 'Hazır'}], callout: 'Bu ekranı yakala'}, {transition: {name: 'perspectiveFlip', frames: 16}}),
    sc('i', 'timeline', 's10', 's10', {title: 'Süreç', events: [{title: '2016', sub: 'İlk kesinti'}, {title: '2019', sub: 'İşyeri değişti'}, {title: '2023', sub: 'Unutuldu'}, {title: 'Bugün', sub: 'Kontrol et'}]}, {transition: {name: 'split', frames: 14}}),
    sc('j', 'data', 's11', 's11', {variant: 'bars', title: 'Yıllara göre birikim (₺)', data: [{label: '2021', value: 900}, {label: '2022', value: 1700}, {label: '2023', value: 3100}, {label: '2024', value: 5200}]}, {transition: {name: 'wipe', frames: 14}}),
    sc('k', 'data', 's12', 's12', {variant: 'donut', title: 'Dağılım', centerValue: '%62', centerLabel: 'BES', data: [{label: 'BES', value: 62}, {label: 'SGK', value: 23}, {label: 'Banka', value: 15}]}, {transition: {name: 'iris', frames: 14}}),
    sc('l', 'reveal', 's13', 's13', {title: 'Bulundu!', kicker: 'Sonuç', sub: 'Şimdi hesabına aktar'}, {transition: {name: 'lightSweep', frames: 16}}),
    sc('m', 'illustration', 's14', 's14', {illustration: 'coins', title: 'Küçük kesintiler', sub: 'yıllar içinde binlere ulaşır'}, {transition: {name: 'blurZoom', frames: 16}, emphasize: ['birikir']}),
    sc('n', 'minimal', 's15', 's15', {}, {transition: {name: 'fade', frames: 14}}),
    sc('o', 'editorial', 's16', 's16', {no: '07', title: 'Dergi gibi başlık', deck: 'İnce çizgiler, serif tipografi ve ölçülü hareket.'}, {background: 'paper', transition: {name: 'slice', frames: 14}}),
    sc('p', 'cta', 's17', 's17', {title: 'Devamı için', button: 'ABONE OL'}, {transition: {name: 'iris', frames: 16}}),
  ] as any,
};
