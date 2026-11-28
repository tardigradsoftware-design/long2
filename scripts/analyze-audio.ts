import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
import {normId, p, readJson, workDir, writeJson, FPS} from './lib';
import {isEmphasisWord} from './nlp';

/** Duraklama + vurgu analizi: hizalamadan (kelime boşlukları) ve ffmpeg silencedetect'ten. Çıktı: work/<ID>/audio.json */
export const analyze = (id: string) => {
  const W = workDir(id);
  const al = readJson(`${W}/alignment.json`);
  const pauses: {startFrame: number; endFrame: number; kind: 'sentence' | 'word'}[] = [];
  const emphasis: {frame: number; word: string; kind: string; sentence: string}[] = [];
  let prevEnd: number | null = null;
  for (const s of al.sentences) {
    s.words.forEach((w: any, k: number) => {
      if (prevEnd !== null) {
        const gap = w.startFrame - prevEnd;
        if (gap >= Math.round(0.3 * FPS)) pauses.push({startFrame: prevEnd, endFrame: w.startFrame, kind: k === 0 ? 'sentence' : 'word'});
      }
      prevEnd = w.endFrame;
      const e = isEmphasisWord(w.w);
      if (e) emphasis.push({frame: w.startFrame, word: w.w, kind: e, sentence: s.i});
    });
  }
  // kelime hızı (kelime/sn) cümle başına
  const rate = al.sentences.map((s: any) => ({i: s.i, wps: +(s.words.length / Math.max(0.1, (s.endFrame - s.startFrame) / FPS)).toFixed(2)}));
  // gerçek sessizlik (varsa wav)
  let silences: {start: number; end: number}[] = [];
  const wav = p('audio', 'normalized', `${id}.wav`);
  if (fs.existsSync(wav)) {
    const r = spawnSync('ffmpeg', ['-i', wav, '-af', 'silencedetect=noise=-38dB:d=0.3', '-f', 'null', '-'], {encoding: 'utf8'});
    const st = [...r.stderr.matchAll(/silence_start: ([\d.]+)/g)].map((m) => +m[1]);
    const en = [...r.stderr.matchAll(/silence_end: ([\d.]+)/g)].map((m) => +m[1]);
    silences = st.map((s, i) => ({start: s, end: en[i] ?? s}));
  }
  const out = {id, durationFrames: al.durationFrames, pauses, emphasis, rate, silences};
  writeJson(`${W}/audio.json`, out);
  return out;
};
if (require.main === module) {
  const id = normId(process.argv[2] ?? '');
  const o = analyze(id);
  console.log(`analyze ${id}: ${o.pauses.length} duraklama, ${o.emphasis.length} vurgu, ${o.silences.length} sessizlik`);
}
