import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
import {p, workDir, normId, FPS} from './lib';

const id = normId(process.argv[2] ?? '');
const dur = process.env.TRIM_SEC; // duman testi için kırpma (sn)
const W = workDir(id);
fs.mkdirSync(`${W}/logs`, {recursive: true});
const log = (n: string) => `${W}/logs/${n}.log`;
const run = (cmd: string, args: string[], logName: string) => {
  const r = spawnSync(cmd, args, {encoding: 'utf8'});
  fs.writeFileSync(log(logName), (r.stdout || '') + (r.stderr || ''));
  if (r.status !== 0) {
    const tail = ((r.stderr || '') + (r.stdout || '')).trim().split('\n').slice(-20).join('\n');
    console.error(`HATA [${logName}] kod=${r.status}\n${tail}`);
    process.exit(r.status || 1);
  }
  return (r.stdout || '').trim();
};

// 1) normalize
const src = p('audio', `${id}_uzun.mp3`);
const wav = p('audio', 'normalized', `${id}.wav`);
if (!fs.existsSync(wav)) {
  if (!fs.existsSync(src)) {
    console.error(`HATA: ${src} yok. Drive'daki "uzun sesler" klasöründen ${id}_uzun.mp3 dosyasını audio/ altına indirin.`);
    process.exit(2);
  }
  fs.mkdirSync(p('audio', 'normalized'), {recursive: true});
  const trim = dur ? ['-t', dur] : [];
  run('ffmpeg', ['-y', '-i', src, ...trim, '-af', 'loudnorm=I=-14:TP=-1:LRA=11', '-ar', '48000', '-ac', '1', wav], 'normalize');
}
const sec = parseFloat(run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', wav], 'probe'));

// 2) transkript (varsa atla)
const script = p('data', 'scripts', `${id}.json`);
const tr = `${W}/transcript.json`;
if (!fs.existsSync(tr)) run('python3', ['-I', p('scripts', 'transcribe.py'), wav, script, tr], 'transcribe');

// 3) hizalama
const out = run('python3', ['-I', p('scripts', 'align.py'), script, tr, `${W}/alignment.json`, String(FPS)], 'align');
console.log(`audio ${id}: ${sec.toFixed(1)} sn, ${out}`);
