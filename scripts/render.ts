import fs from 'node:fs';
import crypto from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {renderMedia, renderStill} from '@remotion/renderer';
import {FPS, normId, p, workDir, writeJson} from './lib';
import {common, getComp} from './renderer';

/**
 * Parçalı, kaldığı yerden devam eden render.
 *   tsx scripts/render.ts <ID|SHOWCASE> [--scale=2] [--chunk=900] [--concurrency=3] [--crf=18] [--frames=a-b] [--out=path] [--no-audio]
 * Video sessiz parçalar halinde render edilir; ffmpeg concat + karışık ses mux (aac 192k, faststart).
 * Parça manifesti plan/hizalama/ayar hash'ine bağlıdır: değişen girdi eski parçaları otomatik geçersiz kılar.
 */
const opt = (k: string, d?: string) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=')[1] ?? d;
const flag = (k: string) => process.argv.includes(`--${k}`);
const raw = process.argv[2] ?? '';
const id = raw === 'SHOWCASE' ? raw : normId(raw);
const scale = parseFloat(opt('scale', '1')!), chunkLen = parseInt(opt('chunk', '900')!), conc = parseInt(opt('concurrency', '3')!), crf = parseInt(opt('crf', '18')!);
const sh = (cmd: string, args: string[]) => { const r = spawnSync(cmd, args, {encoding: 'utf8'}); if (r.status !== 0) throw new Error(`${cmd} hata:\n${(r.stderr || '').split('\n').slice(-15).join('\n')}`); return r.stdout.trim(); };
/** Kaynak kod parmak izi: src/ + remotion.config + assets/{fonts,sfx,lottie}. Kod değişince eski parçalar geçersiz olur. */
const srcHash = () => {
  const h = crypto.createHash('sha1');
  const walk = (d: string) => { for (const e of fs.readdirSync(d, {withFileTypes: true}).sort((a, b) => a.name.localeCompare(b.name))) { const f = `${d}/${e.name}`; if (e.isDirectory()) walk(f); else h.update(f).update(fs.readFileSync(f)); } };
  for (const d of ['src', 'assets/fonts', 'assets/lottie']) if (fs.existsSync(p(d))) walk(p(d));
  h.update(fs.readFileSync(p('remotion.config.ts')));
  return h.digest('hex');
};
const dur = (f: string) => parseFloat(sh('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]));

(async () => {
  const t0 = Date.now();
  const W = workDir(id), CH = `${W}/chunks`;
  fs.mkdirSync(`${W}/logs`, {recursive: true}); fs.mkdirSync(CH, {recursive: true}); fs.mkdirSync(p('out'), {recursive: true});
  const {serveUrl, comp, props} = await getComp(id);
  const fps = comp.fps, total = comp.durationInFrames;
  const fr = opt('frames')?.split('-').map(Number);
  const [from, to] = fr ?? [0, total - 1];
  const hash = crypto.createHash('sha1').update(JSON.stringify(props)).update(srcHash()).update(process.env.RENDER_GL ?? "swangle").update(`${scale}|${crf}|${chunkLen}|${comp.width}x${comp.height}@${fps}`).digest('hex').slice(0, 12);
  const mf = `${CH}/manifest.json`;
  if (flag('force') || !fs.existsSync(mf) || JSON.parse(fs.readFileSync(mf, 'utf8')).hash !== hash) { for (const f of fs.readdirSync(CH)) fs.rmSync(`${CH}/${f}`, {force: true}); writeJson(mf, {hash}); }
  const parts: string[] = [];
  let done = 0, skipped = 0;
  for (let a = from, i = 0; a <= to; a += chunkLen, i++) {
    const b = Math.min(to, a + chunkLen - 1);
    const out = `${CH}/part_${String(i).padStart(3, '0')}.mp4`;
    parts.push(out);
    const expect = (b - a + 1) / fps;
    if (fs.existsSync(out)) { try { if (Math.abs(dur(out) - expect) < 1.5 / fps + 0.05) { skipped++; continue; } } catch { /* bozuk parça: yeniden */ } fs.rmSync(out, {force: true}); }
    await renderMedia({composition: comp, serveUrl, codec: 'h264', outputLocation: out + '.tmp.mp4', inputProps: props, frameRange: [a, b], concurrency: conc, crf, scale, imageFormat: 'jpeg', jpegQuality: 92, pixelFormat: 'yuv420p', colorSpace: 'bt709', muted: true, ...common});
    fs.renameSync(out + '.tmp.mp4', out); done++;
    console.log(`  parça ${i + 1}/${Math.ceil((to - from + 1) / chunkLen)} tamam (${a}-${b})`);
  }
  const list = `${CH}/list.txt`;
  fs.writeFileSync(list, parts.map((f) => `file '${f}'`).join('\n'));
  const silent = `${W}/silent.mp4`;
  sh('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', silent]);
  const finalOut = opt('out', p('out', `${id}.mp4`))!;
  const mixWav = `${W}/mix.wav`;
  const withAudio = !flag('no-audio') && fs.existsSync(mixWav) && !opt('frames');
  const vd = dur(silent);
  if (withAudio) sh('ffmpeg', ['-y', '-v', 'error', '-i', silent, '-i', mixWav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-t', vd.toFixed(3), '-movflags', '+faststart', finalOut]);
  else sh('ffmpeg', ['-y', '-v', 'error', '-i', silent, '-c', 'copy', '-movflags', '+faststart', finalOut]);
  const mb = (fs.statSync(finalOut).size / 1048576).toFixed(1);
  console.log(`render ${id}: ${comp.width * scale}x${comp.height * scale}@${fps} ${vd.toFixed(1)}s ${mb}MB, ses=${withAudio ? 'evet' : 'HAYIR'}, parça ${done} yeni/${skipped} atlandı, ${((Date.now() - t0) / 1000).toFixed(0)} sn -> ${finalOut}`);
  writeJson(`${W}/render.json`, {id, out: finalOut, width: comp.width * scale, height: comp.height * scale, fps, durationFrames: total, audio: withAudio, mb: +mb, seconds: +((Date.now() - t0) / 1000).toFixed(0), scale, crf});
})().catch((e) => { console.error('HATA render:', e.message ?? e); process.exit(1); });
