import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
import {p} from './lib';

/** Altyapı öz-testi:  npm run selftest [-- --full]   (--full: tam Showcase render + QC)  */
const full = process.argv.includes('--full');
const steps: [string, string, string[]][] = [
  ['tip kontrolü', 'npx', ['tsc']],
  ['birim testler', 'npx', ['tsx', '--test', 'tests/core.test.ts']],
  ['varlık kaydı', 'npx', ['tsx', 'scripts/assets.ts', 'verify']],
  ['SHOWCASE plan doğrulama', 'npx', ['tsx', 'scripts/validate.ts', 'SHOWCASE']],
  ['sfx üretimi', 'python3', ['scripts/gen-sfx.py']],
  ['SHOWCASE miksaj', 'npx', ['tsx', 'scripts/mix.ts', 'SHOWCASE']],
  ['sahne kontakt sayfası', 'npx', ['tsx', 'scripts/stills.ts', 'SHOWCASE']],
  ['geçiş kontakt sayfası', 'npx', ['tsx', 'scripts/stills.ts', 'SHOWCASE', '--transitions']],
  ...(full ? ([['SHOWCASE tam render', 'npx', ['tsx', 'scripts/render.ts', 'SHOWCASE', '--chunk=300']], ['SHOWCASE QC', 'npx', ['tsx', 'scripts/qc.ts', 'SHOWCASE']]] as [string, string, string[]][]) : []),
];
// SHOWCASE girdileri (plan/hizalama/ses) fixture'dan üretilir
const m = require('../src/fixtures/showcase');
fs.mkdirSync(p('work', 'SHOWCASE'), {recursive: true}); fs.mkdirSync(p('audio', 'normalized'), {recursive: true});
fs.writeFileSync(p('work', 'SHOWCASE', 'plan.json'), JSON.stringify(m.showcasePlan));
fs.writeFileSync(p('work', 'SHOWCASE', 'alignment.json'), JSON.stringify(m.showcaseAlignment));
spawnSync('ffmpeg', ['-y', '-v', 'error', '-f', 'lavfi', '-i', `sine=f=190:d=${(m.showcaseAlignment.durationFrames / 30).toFixed(2)}`, '-af', 'tremolo=f=2.4:d=0.9,volume=0.5', '-ar', '48000', '-ac', '1', p('audio', 'normalized', 'SHOWCASE.wav')]);
let bad = 0;
for (const [name, cmd, args] of steps) {
  const t0 = Date.now();
  const r = spawnSync(cmd, args, {encoding: 'utf8', cwd: p('')});
  const ok = r.status === 0; if (!ok) bad++;
  const last = (r.stdout + r.stderr).trim().split('\n').filter((l) => !/memory|docker/i.test(l)).slice(-1)[0] ?? '';
  console.log(`[${ok ? 'ok' : 'HATA'}] ${name} (${((Date.now() - t0) / 1000).toFixed(0)}sn) ${last.slice(0, 110)}`);
}
console.log(bad ? `selftest: ${bad} adım başarısız` : 'selftest: hepsi geçti');
process.exit(bad ? 1 : 0);
