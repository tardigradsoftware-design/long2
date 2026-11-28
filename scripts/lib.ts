import fs from 'node:fs';
import path from 'node:path';

export const ROOT = path.resolve(__dirname, '..');
export const FPS = 30;
export const WORDS_PER_SEC = 2.27; // VID_001: 449 kelime / 198 sn
export const p = (...a: string[]) => path.join(ROOT, ...a);
export const readJson = <T = any>(f: string): T => JSON.parse(fs.readFileSync(f, 'utf8'));
export const writeJson = (f: string, d: unknown) => {
  fs.mkdirSync(path.dirname(f), {recursive: true});
  fs.writeFileSync(f, JSON.stringify(d, null, 2));
};
export const normId = (s: string) => {
  if (/^(SHOWCASE|TEST_\d+)$/i.test(s)) return s.toUpperCase(); // altyapı testi kimlikleri
  const m = /(\d{1,3})/.exec(s);
  if (!m) throw new Error(`Geçersiz ID: ${s}`);
  return `VID_${m[1].padStart(3, '0')}`;
};
export const workDir = (id: string) => p('work', id);

// Türkçe küçük harf + noktalama temizliği (hizalama için)
export const tokenize = (s: string): string[] =>
  s
    .replace(/İ/g, 'i').replace(/I/g, 'ı')
    .toLowerCase()
    .replace(/[’'`´]/g, '')
    .replace(/[^0-9a-zçğıöşü\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);

const ABBR = new Set(['sn', 'dr', 'prof', 'doç', 'av', 'no', 'md', 'vb', 'vs', 'örn', 'bkz', 'tel', 'mah', 'cad', 'sok', 'yy', 'tc', 'a.ş', 'ltd', 'şti', 'st']);
const UPPER = 'A-ZÇĞİÖŞÜ';

/** Türkçe kısaltma ve sayılara dikkat ederek cümle böler. */
export function splitSentences(text: string): string[] {
  const t = text.replace(/\s+/g, ' ').trim();
  const out: string[] = [];
  let start = 0;
  const re = /([.!?…]+)(["”’')\]]*)\s+(?=["“‘(]?[A-ZÇĞİÖŞÜ0-9])/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(t))) {
    const end = m.index + m[1].length + m[2].length;
    const before = t.slice(start, m.index);
    const lastTok = (before.split(/\s+/).pop() || '').replace(/[^\p{L}\p{N}.]/gu, '');
    const low = lastTok.toLowerCase().replace(/\.$/, '');
    const isAbbr = ABBR.has(low) || /^[A-ZÇĞİÖŞÜ]$/.test(lastTok) || /(^|\.)[A-ZÇĞİÖŞÜ]\.[A-ZÇĞİÖŞÜ]$/.test(lastTok + '.');
    const isOrdinal = m[1] === '.' && /\d$/.test(before) && !/[.!?]$/.test(before) && /^[0-9]/.test(lastTok);
    const nextIsNum = /^\d/.test(t.slice(end).trimStart());
    if (m[1] === '.' && (isAbbr || (isOrdinal && !nextIsNum && /^\d{1,2}$/.test(lastTok)))) continue;
    out.push(t.slice(start, end).trim());
    start = end;
    while (t[start] === ' ') start++;
  }
  const rest = t.slice(start).trim();
  if (rest) out.push(rest);
  return out;
}
