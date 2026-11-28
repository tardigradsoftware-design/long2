import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
import {normId, p, readJson, workDir, writeJson} from './lib';

/**
 * Orkestratör:  npm run make -- <ID> [--from=adım] [--scale=2] [--no-publish]
 * Adımlar sırayla çalışır; her adım work/<ID>/state.json'a yazılır. plan.json yoksa taslak üretir ve DURUR
 * (planı rafine etmek Claude'un işi). `--from=adım` ile kaldığı yerden devam edilir.
 */
const STEPS = ['data', 'audio', 'analyze', 'draft', 'validate', 'mix', 'stills', 'render', 'qc', 'extras', 'publish'] as const;
type Step = (typeof STEPS)[number];
const id = normId(process.argv[2] ?? '');
const from = (process.argv.find((a) => a.startsWith('--from='))?.split('=')[1] ?? STEPS[0]) as Step;
const scale = process.argv.find((a) => a.startsWith('--scale='));
const W = workDir(id);
fs.mkdirSync(W, {recursive: true});
const sf = `${W}/state.json`;
const state: Record<string, any> = fs.existsSync(sf) ? readJson(sf) : {};
const tsx = (script: string, ...a: string[]) => spawnSync('npx', ['tsx', script, ...a], {encoding: 'utf8', cwd: p('')});
const planOk = () => fs.existsSync(`${W}/plan.json`);

const CMD: Record<Step, () => {status: number; out: string; skip?: string}> = {
  data: () => { if (fs.existsSync(p('data', 'scripts', `${id}.json`))) return {status: 0, out: '', skip: 'mevcut'}; const r = tsx('scripts/parse-xlsx.ts'); return {status: r.status ?? 1, out: r.stdout + r.stderr}; },
  audio: () => { const r = tsx('scripts/audio.ts', id); return {status: r.status ?? 1, out: r.stdout + r.stderr}; },
  analyze: () => { const r = tsx('scripts/analyze-audio.ts', id); return {status: r.status ?? 1, out: r.stdout + r.stderr}; },
  draft: () => { if (planOk()) return {status: 0, out: '', skip: 'plan.json mevcut'}; const r = tsx('scripts/draft.ts', id); return {status: r.status ?? 1, out: r.stdout + r.stderr + '\nplan.json YOK: work/' + id + '/plan.draft.json taslağını rafine edip plan.json olarak kaydedin, sonra: npm run make -- ' + id + ' --from=validate'}; },
  validate: () => { const r = tsx('scripts/validate.ts', id); return {status: r.status ?? 1, out: r.stdout + r.stderr}; },
  mix: () => { if (!fs.existsSync(p('assets', 'sfx', 'whoosh.wav'))) spawnSync('python3', [p('scripts', 'gen-sfx.py')]); const r = tsx('scripts/mix.ts', id); return {status: r.status ?? 1, out: r.stdout + r.stderr}; },
  stills: () => { const r = tsx('scripts/stills.ts', id); return {status: r.status ?? 1, out: r.stdout + r.stderr}; },
  render: () => { const r = tsx('scripts/render.ts', id, ...(scale ? [scale] : [])); return {status: r.status ?? 1, out: r.stdout + r.stderr}; },
  qc: () => { const r = tsx('scripts/qc.ts', id); return {status: r.status ?? 1, out: r.stdout + r.stderr}; },
  extras: () => { const r = tsx('scripts/extras.ts', id); return {status: r.status ?? 1, out: r.stdout + r.stderr}; },
  publish: () => { if (process.argv.includes('--no-publish')) return {status: 0, out: '', skip: '--no-publish'}; const r = tsx('scripts/publish.ts', id); return {status: r.status ?? 1, out: r.stdout + r.stderr}; },
};

for (const step of STEPS.slice(STEPS.indexOf(from))) {
  const t0 = Date.now();
  const r = CMD[step]();
  const last = r.out.trim().split('\n').filter(Boolean).slice(-1)[0] ?? '';
  const ok = r.status === 0;
  state[step] = {ok, at: new Date().toISOString(), seconds: +((Date.now() - t0) / 1000).toFixed(1)};
  writeJson(sf, state);
  console.log(`[${ok ? 'ok' : 'HATA'}] ${step}${r.skip ? ` (atlandı: ${r.skip})` : ''} ${((Date.now() - t0) / 1000).toFixed(0)}sn — ${last}`);
  if (!ok) { console.log(r.out.trim().split('\n').slice(-20).join('\n')); process.exit(1); }
  if (step === 'draft' && !planOk()) { console.log(`DUR: plan.json bekleniyor (work/${id}/plan.draft.json)`); process.exit(0); }
}
