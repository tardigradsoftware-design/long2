import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
import {FPS, normId, p, readJson, workDir} from './lib';
import {computeTimings} from '../src/Video';
import {PlanSchema} from '../src/plan/schema';

/**
 * Nihai ses: anlatım (DEĞİŞTİRİLMEZ: yalnızca normalize edilmiş kopya) + plan sfx'leri + isteğe bağlı müzik yatağı.
 * Müzik anlatım altında sidechaincompress ile kısılır. Çıktı: work/<ID>/mix.wav (loudnorm -14 LUFS).
 */
export const GAIN_DB: Record<string, number> = {whoosh: -20, swish: -21, click: -19, pop: -19, tick: -24, thud: -16, chime: -20, blip: -21, flip: -21};

export const mix = (id: string) => {
  const W = workDir(id);
  const plan = PlanSchema.parse(readJson(`${W}/plan.json`));
  const al = readJson(`${W}/alignment.json`);
  const T = computeTimings(plan, al);
  const voice = p('audio', 'normalized', `${id}.wav`);
  if (!fs.existsSync(voice)) throw new Error(`${voice} yok (npm run audio -- ${id})`);
  // sfx zamanlaması (ms)
  const ev: {file: string; ms: number; db: number}[] = [];
  plan.scenes.forEach((sc, k) => {
    for (const s of sc.sfx) {
      const wordsStart = T[k].start - T[k].lead;
      let frame = s.at === 'start' ? T[k].start - T[k].lead / 2 : typeof s.at === 'number' ? wordsStart + s.at : (() => { const w = al.sentences.flatMap((x: any) => x.words).filter((w: any) => w.startFrame >= T[k].start)[parseInt(s.at.slice(1)) - 1]; return w ? w.startFrame : T[k].start; })();
      const file = p('assets', 'sfx', `${s.name}.wav`);
      if (!fs.existsSync(file)) throw new Error(`sfx yok: ${s.name} (npm run sfx)`);
      ev.push({file, ms: Math.max(0, Math.round((frame / FPS) * 1000)), db: (GAIN_DB[s.name] ?? -20) + 20 * Math.log10(s.gain ?? 1)});
    }
  });
  const music = p('assets', 'music', 'bed.mp3');
  const hasMusic = fs.existsSync(music);
  const args = ['-y', '-i', voice, ...ev.flatMap((e) => ['-i', e.file]), ...(hasMusic ? ['-stream_loop', '-1', '-i', music] : [])];
  const f: string[] = [];
  const labels = ['[v]'];
  f.push(`[0:a]aformat=sample_rates=48000:channel_layouts=stereo,${hasMusic ? 'asplit=2[v][vsc]' : 'anull[v]'}`);
  ev.forEach((e, i) => { f.push(`[${i + 1}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=${e.db}dB,adelay=${e.ms}|${e.ms}[e${i}]`); labels.push(`[e${i}]`); });
  if (hasMusic) {
    const mi = ev.length + 1, dur = al.durationFrames / FPS;
    // müzik: -26 dB yatak, anlatım varken sidechain ile ek kısılma, son 4 sn'de yükselir
    f.push(`[${mi}:a]aformat=sample_rates=48000:channel_layouts=stereo,atrim=0:${dur},volume=-26dB,afade=t=in:d=1.5,afade=t=out:st=${Math.max(0, dur - 2)}:d=2[m0]`);
    f.push(`[m0][vsc]sidechaincompress=threshold=0.03:ratio=8:attack=20:release=400[m1]`);
    f.push(`[m1]volume='if(gte(t,${Math.max(0, dur - 6)}),1.8,1)':eval=frame[m]`);
    labels.push('[m]');
  }
  f.push(`${labels.join('')}amix=inputs=${labels.length}:duration=first:normalize=0,loudnorm=I=-14:TP=-1:LRA=11,aresample=48000[out]`);
  const out = `${W}/mix.wav`;
  fs.mkdirSync(`${W}/logs`, {recursive: true});
  const r = spawnSync('ffmpeg', [...args, '-filter_complex', f.join(';'), '-map', '[out]', '-ar', '48000', '-ac', '2', out], {encoding: 'utf8'});
  fs.writeFileSync(`${W}/logs/mix.log`, r.stderr);
  if (r.status !== 0) throw new Error('mix hata:\n' + r.stderr.split('\n').slice(-20).join('\n'));
  return {out, sfx: ev.length, music: hasMusic};
};
if (require.main === module) { const id = normId(process.argv[2] ?? ''); const r = mix(id); console.log(`mix ${id}: ${r.sfx} sfx, müzik=${r.music} -> ${r.out}`); }
