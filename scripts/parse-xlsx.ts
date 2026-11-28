import * as XLSX from 'xlsx';
import {p, writeJson, normId, splitSentences, WORDS_PER_SEC} from './lib';

const wb = XLSX.readFile(p('data', 'source', 'uzun_tts1.xlsx'));
const rows = XLSX.utils.sheet_to_json<Record<string, string>>(wb.Sheets[wb.SheetNames[0]], {defval: ''});
const key = (r: Record<string, string>, re: RegExp) => r[Object.keys(r).find((k) => re.test(k)) as string] ?? '';

const clean = (s: string) => s.replace(/\\_/g, '_').trim();
const index: any[] = [];
for (const r of rows) {
  const rawId = clean(key(r, /video id/i));
  if (!rawId) continue;
  const id = normId(rawId);
  const text = String(key(r, /tts/i)).replace(/\s+/g, ' ').trim();
  const endRaw = clean(String(key(r, /end/i)));
  const endScreenId = endRaw ? normId(endRaw) : null;
  const sentences = splitSentences(text).map((t, i) => ({i: `s${i + 1}`, t}));
  const words = text.split(/\s+/).length;
  const titleShort = sentences[0].t.replace(/[.!?…:;,"”]+$/g, '').split(/\s+/).slice(0, 7).join(' ');
  const hook = sentences.slice(0, 2).map((s) => s.t).join(' ');
  writeJson(p('data', 'scripts', `${id}.json`), {id, endScreenId, text, sentences, hook, titleShort});
  index.push({id, title: titleShort, endScreenId, words, estSec: Math.round(words / WORDS_PER_SEC), sentences: sentences.length});
}
writeJson(p('data', 'index.json'), index);
console.log(`data: ${index.length} senaryo, ${index.reduce((a, b) => a + b.sentences, 0)} cümle`);
