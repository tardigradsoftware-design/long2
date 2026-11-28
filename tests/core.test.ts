import test from 'node:test';
import assert from 'node:assert/strict';
import {splitSentences, tokenize, normId} from '../scripts/lib';
import {firstAmount, searchQuery, tagSentence, isEmphasisWord} from '../scripts/nlp';
import {PlanSchema} from '../src/plan/schema';
import {showcaseAlignment as al, showcasePlan} from '../src/fixtures/showcase';
import {computeTimings} from '../src/Video';
import {validatePlan} from '../scripts/validate';
import {verifyRegistry} from '../scripts/assets';

test('cümle bölme: T.C. ve sayı kısaltmaları korunur', () => {
  const s = splitSentences('Önce T.C. kimlik numaranla gir. Sonra 3. adıma geç. 5.000 TL çıktı! Bitti mi?');
  assert.equal(s.length, 4); assert.match(s[0], /T\.C\. kimlik/); assert.match(s[2], /5\.000/);
});
test('tokenize: Türkçe I/İ ve noktalama', () => assert.deepEqual(tokenize('İşte IBAN’ına, çek!'), ['işte', 'ıbanına', 'çek']));
test('normId', () => { assert.equal(normId('vid_7'), 'VID_007'); assert.equal(normId('SHOWCASE'), 'SHOWCASE'); assert.throws(() => normId('abc')); });
test('nlp: tutar, arama sorgusu, etiketler', () => {
  assert.deepEqual(firstAmount('48.250,50 TL var'), {value: 48250.5, suffix: ' ₺', decimals: 2});
  assert.equal(searchQuery('Arama çubuğuna Şahıs Ödemeleri Sorgulama yaz ve aç'), 'Şahıs Ödemeleri Sorgulama');
  assert.ok(tagSentence('Zamanaşımı nedeniyle hak kaybı yaşarsın').includes('problem'));
  assert.equal(isEmphasisWord('IBAN'), 'acronym'); assert.equal(isEmphasisWord('masa'), null);
});
test('plan şeması + doğrulama: SHOWCASE geçer', () => {
  PlanSchema.parse(showcasePlan);
  const r = validatePlan(showcasePlan, al); assert.deepEqual(r.errors, []);
});
test('zamanlama değişmezi: Σ uzunluk − Σ geçiş = ses süresi; sahne başlangıçları cümle başlangıcı', () => {
  const T = computeTimings(showcasePlan, al);
  const total = T.reduce((s, t) => s + t.length, 0) - showcasePlan.scenes.slice(1).reduce((s, x) => s + (x.transition?.frames ?? 0), 0);
  assert.equal(total, al.durationFrames);
  T.forEach((t, k) => { if (k) assert.equal(t.start, al.sentences.find((s) => s.i === showcasePlan.scenes[k].from)!.startFrame); });
});
test('doğrulama: boşluk, bilinmeyen cümle ve _todo yakalanır', () => {
  const bad = structuredClone(showcasePlan); bad.scenes[2].from = 's9';
  assert.ok(validatePlan(bad, al).errors.some((e) => /boşluk|çakışma/.test(e)));
  const todo = structuredClone(showcasePlan); (todo.scenes[0].props as any).title = '_todo';
  assert.ok(validatePlan(todo, al).errors.some((e) => /_todo/.test(e)));
  const ghost = structuredClone(showcasePlan); ghost.scenes[1].to = 's99';
  assert.ok(validatePlan(ghost, al).errors.some((e) => /bilinmeyen/.test(e)));
});
test('varlık kaydı geçerli', () => assert.deepEqual(verifyRegistry().errors, []));
