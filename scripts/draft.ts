import fs from 'node:fs';
import {FPS, WORDS_PER_SEC, normId, p, readJson, workDir, writeJson} from './lib';
import {tagSentence, searchQuery, firstAmount, isEmphasisWord, Tag} from './nlp';
import {styles, StyleName} from '../src/core/design';
import {syntheticAlignment} from '../src/audio/synthetic';
import type {Alignment} from '../src/audio/types';

/**
 * Otomatik TASLAK plan: cümleleri anlam işaretlerine göre görsel niyete çevirir, ritme göre sahnelere gruplar,
 * geçiş/kamera/ses efektlerini çeşitlilik kuralıyla seçer. `_todo` alanları, planı gözden geçiren (Claude) için kısa
 * ekran metinlerinin tamamlanması gereken yerlerdir. Çıktı: work/<ID>/plan.draft.json
 */
const id = normId(process.argv[2] ?? '');
const arg = (k: string) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=')[1];
const synthetic = process.argv.includes('--synthetic');
const W = workDir(id);
const script = readJson(`data/scripts/${id}.json`.replace(/^/, p('') + '/'));
const alignment: Alignment = synthetic || !fs.existsSync(`${W}/alignment.json`)
  ? syntheticAlignment(id, script.sentences.map((s: any) => s.t), FPS, 1 / WORDS_PER_SEC, 0.3)
  : readJson(`${W}/alignment.json`);
const sentTags = alignment.sentences.map((s) => ({s, tags: new Set<Tag>(tagSentence(s.t))}));

// --- stil önerisi (konu anahtar kelimeleri) ---
const all = script.text.toLowerCase();
const score = (re: RegExp) => (all.match(re) || []).length;
const suggest = (): StyleName =>
  score(/e-devlet|iban|sgk|banka|para|ödeme|birikim|vergi|maaş/g) > 6 ? 'infographic'
  : score(/hikaye|tarih|savaş|imparator|medeniyet/g) > 4 ? 'documentary'
  : score(/kod|yazılım|sistem|algoritma|veri/g) > 6 ? 'technical' : 'cinematic';
const style = (arg('style') as StyleName) ?? suggest();
const st = styles[style];

// --- gruplama: hedef 4–9 sn, sert türler tek başına ---
const HARD: Tag[] = ['cta', 'mockup'];
const groups: (typeof sentTags)[] = [];
let cur: typeof sentTags = [];
const dur = (g: typeof sentTags) => (g.length ? (g[g.length - 1].s.endFrame - g[0].s.startFrame) / FPS : 0);
for (const x of sentTags) {
  const hard = HARD.some((h) => x.tags.has(h));
  const prevHard = cur.length && HARD.some((h) => cur[cur.length - 1].tags.has(h));
  const wouldBe = dur([...cur, x]);
  if (cur.length && (hard || prevHard || wouldBe > 9 || (dur(cur) >= 4.5 && wouldBe > 7))) { groups.push(cur); cur = []; }
  cur.push(x);
}
if (cur.length) groups.push(cur);
// çok kısa grupları öncekiyle birleştir
for (let i = groups.length - 1; i > 0; i--) if (dur(groups[i]) < 2.5 && !groups[i].some((x) => HARD.some((h) => x.tags.has(h)))) { groups[i - 1].push(...groups[i]); groups.splice(i, 1); }

const has = (g: typeof sentTags, t: Tag) => g.some((x) => x.tags.has(t));
const chooseKind = (g: typeof sentTags, idx: number, last: boolean, prev: string[]): string => {
  if (idx === 0) return 'open';
  if (has(g, 'cta')) return last || idx > groups.length - 3 ? 'cta' : 'minimal';
  if (has(g, 'mockup') && g.some((x) => searchQuery(x.s.t))) return 'mockup';
  if (has(g, 'mockup')) return 'mockup';
  if ((has(g, 'money') || has(g, 'percent')) && g.some((x) => firstAmount(x.s.t)) && !has(g, 'sequence')) return 'data';
  if (has(g, 'problem')) return 'problem';
  if (has(g, 'solution')) return 'solution';
  if (has(g, 'contrast') && g.length >= 2) return 'comparison';
  if ((has(g, 'sequence') && g.length >= 2) || g.filter((x) => x.tags.has('step')).length >= 2) return 'process';
  // varsayılan: ritim için kinetic / illustration / minimal / editorial dönüşümü
  const cycle = ['kinetic', 'illustration', 'kinetic', 'minimal'];
  let k = cycle[idx % cycle.length];
  if (prev.slice(-2).every((x) => x === k)) k = k === 'kinetic' ? 'minimal' : 'kinetic';
  return k;
};

const words = (t: string, n: number) => t.replace(/[.!?…:;,"”]+$/g, '').split(/\s+/).slice(0, n).join(' ');
const kinds: string[] = [];
const SAFE_REPEAT = new Set(['mockup']);
const scenes = groups.map((g, i) => {
  let kind = chooseKind(g, i, i === groups.length - 1, kinds);
  if (kinds.length >= 2 && kinds.slice(-2).every((k) => k === kind) && !SAFE_REPEAT.has(kind) && kind !== 'cta') kind = kind === 'kinetic' ? 'minimal' : 'kinetic';
  kinds.push(kind);
  const from = g[0].s.i, to = g[g.length - 1].s.i;
  const text = g.map((x) => x.s.t).join(' ');
  const emph = [...new Set(g.flatMap((x) => x.s.words.map((w) => w.w)).filter((w) => isEmphasisWord(w)).map((w) => w.replace(/[.,!?:;"”’']/g, '')))].slice(0, 4);
  const props: Record<string, any> = {};
  let sfx: any[] = [];
  switch (kind) {
    case 'open': props.title = script.titleShort; props.kicker = '_todo: 1-3 kelimelik üst başlık'; break;
    case 'mockup': { const q = g.map((x) => searchQuery(x.s.t)).find(Boolean); props.url = 'portal.ornek.gov'; props.query = q ?? '_todo'; props.title = '_todo: ekran başlığı'; props.rows = []; props._todo = 'rows: 2-3 örnek satır {a,b,tag}'; sfx = [{at: 'w3', name: 'click'}]; break; }
    case 'data': { const a = g.map((x) => firstAmount(x.s.t)).find(Boolean)!; props.variant = 'counter'; props.value = a.value; props.suffix = a.suffix; props.decimals = a.decimals; props.label = '_todo: kısa etiket'; sfx = [{at: 'start', name: 'tick'}]; break; }
    case 'problem': props.title = words(g[0].s.t, 5); props.illustration = has(g, 'time') ? 'hourglass' : 'alert'; sfx = [{at: 'start', name: 'blip'}]; break;
    case 'solution': props.title = words(g[0].s.t, 5); props.items = ['_todo', '_todo', '_todo']; sfx = [{at: 'start', name: 'chime'}]; break;
    case 'comparison': props.title = '_todo'; props.left = {title: 'Yanlış', items: ['_todo']}; props.right = {title: 'Doğru', items: ['_todo']}; break;
    case 'process': props.title = '_todo'; props.steps = g.slice(0, 4).map((x) => ({title: words(x.s.t, 3), sub: '_todo'})); break;
    case 'illustration': props.illustration = has(g, 'money') ? 'coins' : has(g, 'time') ? 'hourglass' : 'document'; props.title = words(g[0].s.t, 4); break;
    case 'minimal': props.title = words(text, 9); break;
    case 'cta': props.title = 'Devamı için'; props.button = 'ABONE OL'; break;
  }
  const prevT = (arr: any[]) => arr.length ? arr[arr.length - 1].transition?.name : undefined;
  return {id: `sc${String(i + 1).padStart(2, '0')}`, kind, from, to, props, emphasize: emph, sfx, _text: words(text, 14)} as any;
});

// geçiş + kamera çeşitliliği
const moves = ['push', 'drift', 'pull', 'panRight', 'push', 'panLeft'];
let tIdx = 0, last = '';
scenes.forEach((sc, i) => {
  sc.camera = {move: moves[i % moves.length]};
  if (i === 0) return;
  let name = st.transitions[tIdx % st.transitions.length];
  if (sc.kind === 'problem' && st.transitions.includes('glitch')) name = 'glitch';
  if (name === last) name = st.transitions[(++tIdx) % st.transitions.length];
  tIdx++; last = name;
  sc.transition = {name, frames: name === 'glitch' ? 10 : 14};
  sc.sfx = [{at: 'start', name: name === 'glitch' ? 'swish' : 'whoosh', gain: 0.8}, ...(sc.sfx ?? []).filter((s: any) => s.at !== 'start')];
});
if (scenes.length) scenes[scenes.length - 1].props.endScreen = true;

const plan = {id, style, topic: script.titleShort, format: {width: 1920, height: 1080, fps: 30}, subtitles: {enabled: true, wordsPerPage: 7, box: true}, scenes, endScreen: {id: script.endScreenId}};
writeJson(`${W}/plan.draft.json`, plan);
const todo = JSON.stringify(plan).split('_todo').length - 1;
console.log(`draft ${id}: stil=${style}, ${scenes.length} sahne [${[...new Set(kinds)].join(',')}], ${todo} _todo, ${synthetic ? 'SENTETİK zamanlama' : 'gerçek hizalama'}`);
