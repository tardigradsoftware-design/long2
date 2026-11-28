import fs from 'node:fs';
import {p, readJson, writeJson} from './lib';

/** Varlık kaydı yönetimi.  list | add <json> | verify.   Dış varlık yalnızca kayıtlıysa ve lisansı izinliyse kullanılabilir. */
export type Asset = {id: string; type: string; file: string; source: string; license: string; attribution: boolean; attributionText?: string; usedIn: string[]};
const REG = p('assets', 'registry.json');
export const loadRegistry = () => readJson<{allowedLicenses: string[]; assets: Asset[]}>(REG);

export const verifyRegistry = (): {errors: string[]; warnings: string[]} => {
  const reg = loadRegistry();
  const errors: string[] = [], warnings: string[] = [];
  const ids = new Set<string>();
  for (const a of reg.assets) {
    if (ids.has(a.id)) errors.push(`yinelenen id: ${a.id}`); ids.add(a.id);
    if (!reg.allowedLicenses.includes(a.license)) errors.push(`${a.id}: lisans '${a.license}' izinli listede değil`);
    if (a.attribution && !a.attributionText) errors.push(`${a.id}: atıf gerekli ama attributionText yok`);
    if (!a.source) errors.push(`${a.id}: kaynak yok`);
    if (!a.file.startsWith('npm:') && !a.file.includes('*') && !fs.existsSync(p(a.file))) errors.push(`${a.id}: dosya yok (${a.file})`);
  }
  return {errors, warnings};
};
/** Bir planın referans verdiği dış varlıklar (props.asset / props.assets[]) kayıtlı mı? */
export const planAssetsMissing = (plan: any): string[] => {
  const known = new Set(loadRegistry().assets.map((a) => a.id));
  const used = new Set<string>();
  for (const sc of plan.scenes) { const pr = sc.props ?? {}; if (pr.asset) used.add(pr.asset); (pr.assets ?? []).forEach((x: string) => used.add(x)); }
  return [...used].filter((x) => !known.has(x));
};
if (require.main === module) {
  const [cmd, arg] = process.argv.slice(2);
  if (cmd === 'add') { const reg = loadRegistry(); const a = JSON.parse(arg); reg.assets.push(a); writeJson(REG, reg); console.log('eklendi:', a.id); }
  if (cmd === 'list') console.log(loadRegistry().assets.map((a) => `${a.id}\t${a.type}\t${a.license}`).join('\n'));
  if (cmd === 'verify' || !cmd) { const {errors} = verifyRegistry(); errors.forEach((e) => console.log('  HATA:', e)); console.log(`assets: ${loadRegistry().assets.length} kayıt, ${errors.length} hata`); process.exit(errors.length ? 1 : 0); }
}
