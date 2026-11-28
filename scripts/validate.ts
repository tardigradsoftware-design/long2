import fs from 'node:fs';
import {FPS, normId, readJson, workDir} from './lib';
import {PlanSchema, SCENE_KINDS} from '../src/plan/schema';
import {syntheticAlignment} from '../src/audio/synthetic';
import {computeTimings} from '../src/Video';

/** Plan doğrulama: şema, cümle referansları, boşluk/çakışma, geçiş sığması, kind'e özgü zorunlu alanlar, kısa ekran metni, durağanlık. */
export const validatePlan = (planRaw: unknown, al: any): {errors: string[]; warnings: string[]} => {
  const errors: string[] = [], warnings: string[] = [];
  const r = PlanSchema.safeParse(planRaw);
  if (!r.success) return {errors: r.error.issues.map((i) => `şema: ${i.path.join('.')} ${i.message}`), warnings};
  const plan = r.data;
  const idx = new Map<string, number>(al.sentences.map((s: any, i: number) => [s.i, i]));
  let expectNext = 0;
  plan.scenes.forEach((sc, k) => {
    const a = idx.get(sc.from), b = idx.get(sc.to);
    if (a === undefined || b === undefined) return errors.push(`${sc.id}: bilinmeyen cümle ${sc.from}/${sc.to}`);
    if (b < a) errors.push(`${sc.id}: to < from`);
    if (a !== expectNext) errors.push(`${sc.id}: ${a > expectNext ? 'boşluk' : 'çakışma'} (beklenen s${expectNext + 1}, gelen ${sc.from})`);
    expectNext = b + 1;
    const props = sc.props as Record<string, any>;
    const need: Record<string, string[]> = {open: ['title'], data: ['variant'], process: ['steps'], comparison: ['left', 'right'], timeline: ['events'], mockup: [], solution: ['title'], reveal: ['title']};
    for (const key of need[sc.kind] ?? []) if (props[key] === undefined) errors.push(`${sc.id} (${sc.kind}): props.${key} eksik`);
    const json = JSON.stringify(props);
    if (json.includes('_todo')) errors.push(`${sc.id}: tamamlanmamış _todo alanı var`);
    if (sc.kind === 'data') {
      const v = props.variant;
      if (v === 'counter' && typeof props.value !== 'number') errors.push(`${sc.id}: counter için sayısal value gerekli`);
      if ((v === 'bars' || v === 'donut') && !Array.isArray(props.data)) errors.push(`${sc.id}: ${v} için data[] gerekli`);
    }
    for (const t of ['title', 'label', 'sub', 'kicker', 'callout']) if (typeof props[t] === 'string' && props[t].split(/\s+/).length > 12) warnings.push(`${sc.id}: props.${t} 12 kelimeden uzun (ekran metni kısa olmalı)`);
    if (k > 0 && !sc.transition) warnings.push(`${sc.id}: giriş geçişi yok (sert kesme)`);
  });
  if (expectNext !== al.sentences.length) errors.push(`plan ${expectNext}/${al.sentences.length} cümleyi kapsıyor`);
  if (errors.length) return {errors, warnings};
  const T = computeTimings(plan, al);
  const total = T.reduce((s, t) => s + t.length, 0) - plan.scenes.slice(1).reduce((s, x) => s + (x.transition?.frames ?? 0), 0);
  if (total !== al.durationFrames) errors.push(`toplam süre ${total} ≠ ses süresi ${al.durationFrames}`);
  T.forEach((t, k) => {
    const dur = t.end - t.start, sc = plan.scenes[k];
    if (dur < 1.2 * FPS) warnings.push(`${sc.id}: sahne ${(dur / FPS).toFixed(1)} sn — çok kısa`);
    if (dur > 11 * FPS) warnings.push(`${sc.id}: sahne ${(dur / FPS).toFixed(1)} sn — 11 sn'den uzun, bölmeyi düşünün`);
    const tr = sc.transition?.frames ?? 0;
    if (tr > t.length / 2 || tr > (plan.scenes[k - 1] ? T[k - 1].length / 2 : 99)) errors.push(`${sc.id}: geçiş (${tr}) komşu sahnelere sığmıyor`);
    // 3 sn'den uzun durağan: hareketsiz kamera + metin-dışı içerik
    if (dur > 3 * FPS && sc.camera?.move === 'static' && !['data', 'process', 'timeline', 'mockup', 'kinetic'].includes(sc.kind)) warnings.push(`${sc.id}: ${(dur / FPS).toFixed(1)} sn durağan kamera`);
  });
  // çeşitlilik: ardışık aynı tür
  plan.scenes.forEach((sc, k) => { if (k >= 2 && plan.scenes[k - 1].kind === sc.kind && plan.scenes[k - 2].kind === sc.kind && sc.kind !== 'mockup') warnings.push(`${sc.id}: 3 ardışık '${sc.kind}' sahnesi`); });
  const uniq = new Set(plan.scenes.map((s) => s.kind)).size;
  if (plan.scenes.length >= 8 && uniq < 4) warnings.push(`görsel çeşitlilik düşük: ${uniq} farklı sahne türü`);
  return {errors, warnings};
};

if (require.main === module) {
  const arg = process.argv[2] ?? '';
  let plan: any, al: any, label = arg;
  if (arg === 'SHOWCASE') { const m = require('../src/fixtures/showcase'); plan = m.showcasePlan; al = m.showcaseAlignment; }
  else { const id = normId(arg); const W = workDir(id); plan = readJson(`${W}/${process.argv.includes('--draft') ? 'plan.draft.json' : 'plan.json'}`); al = fs.existsSync(`${W}/alignment.json`) && !process.argv.includes('--synthetic') ? readJson(`${W}/alignment.json`) : syntheticAlignment(id, readJson(`data/scripts/${id}.json`).sentences.map((s: any) => s.t), FPS, 1 / 2.27, 0.3); label = id; }
  const {errors, warnings} = validatePlan(plan, al);
  warnings.forEach((w) => console.log('  uyarı:', w));
  errors.forEach((e) => console.log('  HATA:', e));
  console.log(`validate ${label}: ${errors.length} hata, ${warnings.length} uyarı`);
  process.exit(errors.length ? 1 : 0);
}
