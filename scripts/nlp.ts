/** Türkçe anlam işaretleri. Amaç: cümleden görsel niyet çıkarmak (process / data / problem / mockup / cta …). */
export type Tag = 'cta' | 'mockup' | 'money' | 'number' | 'percent' | 'problem' | 'solution' | 'contrast' | 'sequence' | 'question' | 'time' | 'warning' | 'step';
const lc = (s: string) => s.replace(/İ/g, 'i').replace(/I/g, 'ı').toLowerCase();

const RULES: [Tag, RegExp][] = [
  ['cta', /(abone ol|aşağıya yaz|yorum|bildirim|ekrandaki video|oradan devam|beğen)/],
  ['mockup', /(arama çubuğuna|tıkla|butonuna|menüsüne|ekranını aç|giriş yap|sekmesi|sorgula yaz|yaz ve)/],
  ['money', /(\d[\d.,]*\s*(tl|₺|lira|bin|milyon|milyar)|₺|\blira\b|\bpara(n|nı|yı|lar)?\b|iban|birikim|maaş|ödeme|ödenek|iade)/],
  ['percent', /(yüzde|%\s?\d|\d\s?%|oran)/],
  ['number', /\b\d[\d.,]*\b/],
  ['problem', /(kaybet|kaybı|zamanaşımı|zarar|risk|yanlış|hata|cezası?|ceza|geç kal|devlete devred|haberin olmadığı|ihmal|sorun|tuzak|dolandır)/],
  ['solution', /(çözüm|çözer|çözülür|böylece|garanti|güvence|kurtar|sorunsuz)/],
  ['contrast', /(oysa|ama |fakat|çoğu (kişi|rehber)|yerine|aksine|farkı|fark )/],
  ['sequence', /(ilk hamle|sıradaki hamle|ardından|hemen ardından|önce|sonra|son olarak|üçüncü|ikinci|birinci|adım|şimdi .* geç)/],
  ['question', /\?/],
  ['time', /(zaman|süre|gün|ay|yıl|saat|haziran|ocak|şubat|mart|nisan|mayıs|temmuz|ağustos|eylül|ekim|kasım|aralık)/],
  ['warning', /(dikkat|sakın|asla|kritik|mutlaka|unutma|atlama)/],
  ['step', /(bas|seç|gir|aç|yaz|ekle|kaydet|git|tıkla)\b/],
];

export const tagSentence = (t: string): Tag[] => {
  const s = lc(t);
  return RULES.filter(([, re]) => re.test(s)).map(([tag]) => tag);
};

/** "arama çubuğuna X yaz" kalıbından X. */
export const searchQuery = (t: string): string | null => {
  const m = /arama çubuğuna\s+(.+?)\s+yaz/i.exec(t);
  return m ? m[1].replace(/^["“”]|["“”]$/g, '').trim() : null;
};

/** İlk anlamlı para/oran değeri -> {value, suffix}. tr-TR sayı biçimi: 48.250,50 */
export const firstAmount = (t: string): {value: number; suffix: string; decimals: number} | null => {
  const m = /(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d{1,2}))?\s*(tl|₺|lira|bin|milyon|milyar|yüzde|%)?/i.exec(t);
  if (!m) return null;
  const value = parseFloat(m[1].replace(/\./g, '') + (m[2] ? '.' + m[2] : ''));
  const u = (m[3] ?? '').toLowerCase();
  const suffix = u === 'tl' || u === '₺' || u === 'lira' ? ' ₺' : u === 'yüzde' || u === '%' ? '%' : u ? ' ' + u : '';
  return {value, suffix, decimals: m[2] ? m[2].length : 0};
};

export const EMPH_LEX = ['kritik', 'dikkat', 'asla', 'hemen', 'sakın', 'mutlaka', 'unutma', 'önemli', 'ücretsiz', 'kaybet', 'binlerce', 'kuruşu kuruşuna', 'tek seferde', 'zamanaşımı'];
export const isEmphasisWord = (w: string): 'number' | 'acronym' | 'lexicon' | null => {
  const c = w.replace(/[.,!?:;"”’']/g, '');
  if (/\d/.test(c)) return 'number';
  if (/^[A-ZÇĞİÖŞÜ]{2,}$/.test(c)) return 'acronym';
  if (EMPH_LEX.some((e) => lc(c).startsWith(e))) return 'lexicon';
  return null;
};
