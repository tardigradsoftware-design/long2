import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
import {FPS, normId, p, readJson, workDir, writeJson} from './lib';
import {planAssetsMissing, verifyRegistry} from './assets';
import {validatePlan} from './validate';

/**
 * Nihai dosya kalite kontrolü. Hata -> çıkış kodu 1 (video "bitti" sayılmaz).
 * Kontroller: bütünlük, çözünürlük/fps, süre (ses ±1 kare), ses akışı + LUFS/true-peak, siyah kare, donuk (freeze) bölüm,
 * altyazı zamanlaması, sahne zamanlaması, eksik varlık/lisans, dosya boyutu, kenara taşan içerik (still'lerden).
 */
const run = (cmd: string, args: string[]) => spawnSync(cmd, args, {encoding: 'utf8', maxBuffer: 1 << 28});
export const qc = (id: string, file?: string) => {
  const W = workDir(id);
  const errors: string[] = [], warnings: string[] = [], info: string[] = [];
  const rj = fs.existsSync(`${W}/render.json`) ? readJson(`${W}/render.json`) : null;
  const out = file ?? rj?.out ?? p('out', `${id}.mp4`);
  if (!fs.existsSync(out)) return {errors: [`dosya yok: ${out}`], warnings, info};
  const pr = run('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_type,codec_name,width,height,r_frame_rate,pix_fmt,sample_rate,channels:format=duration,size', '-of', 'json', out]);
  if (pr.status !== 0) return {errors: ['ffprobe dosyayı okuyamadı (bozuk)'], warnings, info};
  const j = JSON.parse(pr.stdout);
  const v = j.streams.find((s: any) => s.codec_type === 'video'), a = j.streams.find((s: any) => s.codec_type === 'audio');
  const dur = parseFloat(j.format.duration), mb = parseInt(j.format.size) / 1048576;
  const [n, d] = v.r_frame_rate.split('/').map(Number), fps = n / d;
  info.push(`${v.width}x${v.height}@${fps} ${v.codec_name}/${v.pix_fmt} ${dur.toFixed(2)}s ${mb.toFixed(1)}MB`);
  if (v.codec_name !== 'h264') errors.push(`codec ${v.codec_name} (h264 bekleniyordu)`);
  if (v.pix_fmt !== 'yuv420p') errors.push(`pix_fmt ${v.pix_fmt} (yuv420p bekleniyordu)`);
  // plan/hizalama
  let al: any = null, plan: any = null;
  const alF = id === 'SHOWCASE' ? `${W}/alignment.json` : `${W}/alignment.json`;
  if (fs.existsSync(alF) && fs.existsSync(`${W}/plan.json`)) { al = readJson(alF); plan = readJson(`${W}/plan.json`); }
  if (rj) { if (v.width !== rj.width || v.height !== rj.height) errors.push(`çözünürlük ${v.width}x${v.height} ≠ ${rj.width}x${rj.height}`); if (Math.abs(fps - rj.fps) > 0.01) errors.push(`fps ${fps} ≠ ${rj.fps}`); }
  if (al) {
    const want = al.durationFrames / (rj?.fps ?? FPS);
    if (Math.abs(dur - want) > 1.5 / (rj?.fps ?? FPS) + 0.03) errors.push(`süre ${dur.toFixed(3)}s ≠ ses süresi ${want.toFixed(3)}s (±1 kare)`);
    const vr = validatePlan(plan, al); vr.errors.forEach((e) => errors.push('plan: ' + e)); vr.warnings.forEach((w) => warnings.push('plan: ' + w));
    // altyazı zamanlaması: monoton ve süre içinde
    let prev = -1, bad = 0;
    for (const s of al.sentences) for (const w of s.words) { if (w.startFrame < prev - 1 || w.endFrame < w.startFrame || w.endFrame > al.durationFrames + 2) bad++; prev = w.startFrame; }
    if (bad) errors.push(`altyazı zamanlaması: ${bad} kelime sırasız/taşıyor`);
    if (al.lowConf?.length) warnings.push(`düşük hizalama güveni: ${al.lowConf.join(',')} (genel ${al.conf})`);
    const miss = planAssetsMissing(plan); if (miss.length) errors.push(`kayıtsız varlık: ${miss.join(', ')}`);
  }
  // ses
  if (!a) errors.push('ses akışı yok');
  else {
    info.push(`ses ${a.codec_name} ${a.sample_rate}Hz ${a.channels}ch`);
    const e = run('ffmpeg', ['-i', out, '-vn', '-af', 'ebur128=peak=true', '-f', 'null', '-']).stderr;
    const sum = e.slice(e.lastIndexOf('Summary:'));
    const I = parseFloat(/I:\s+(-?[\d.]+) LUFS/.exec(sum)?.[1] ?? 'NaN'), tp = parseFloat(/Peak:\s+(-?[\d.]+) dBFS/.exec(sum)?.[1] ?? 'NaN');
    info.push(`LUFS ${I}, tepe ${tp} dBFS`);
    if (!(I > -40)) errors.push(`ses fiilen sessiz (${I} LUFS)`);
    else if (!(I > -16 && I < -12)) warnings.push(`entegre ses seviyesi ${I} LUFS (hedef -14)`);
    if (tp > -0.9) errors.push(`true-peak ${tp} dBFS > -1`);
    const sil = run('ffmpeg', ['-i', out, '-vn', '-af', 'silencedetect=noise=-50dB:d=2', '-f', 'null', '-']).stderr;
    const longSil = [...sil.matchAll(/silence_duration: ([\d.]+)/g)].map((m) => +m[1]).filter((x) => x > 4);
    if (longSil.length) warnings.push(`${longSil.length} adet >4 sn sessizlik`);
  }
  // siyah / donuk
  const bd = run('ffmpeg', ['-i', out, '-an', '-vf', 'blackdetect=d=0.15:pix_th=0.02:pic_th=0.99', '-f', 'null', '-']).stderr;
  for (const m of bd.matchAll(/black_start:([\d.]+) black_end:([\d.]+)/g)) errors.push(`siyah kare: ${(+m[1]).toFixed(2)}–${(+m[2]).toFixed(2)} sn`);
  const fd = run('ffmpeg', ['-i', out, '-an', '-vf', 'freezedetect=n=-55dB:d=3', '-f', 'null', '-']).stderr;
  for (const m of fd.matchAll(/freeze_start: ([\d.]+)/g)) warnings.push(`donuk görüntü ≥3 sn: ${(+m[1]).toFixed(1)}. sn'den`);
  if (mb > 2048) errors.push(`dosya ${mb.toFixed(0)}MB (>2GB)`);
  const reg = verifyRegistry(); reg.errors.forEach((e) => errors.push('varlık: ' + e));
  // kenara taşma: still'lerin dış 14px şeridindeki aktivite (yalnızca uyarı)
  const sd = `${W}/stills`;
  if (fs.existsSync(sd)) for (const f of fs.readdirSync(sd).filter((x) => x.endsWith('.jpg'))) {
    const r = run('convert', [`${sd}/${f}`, '(', '+clone', '-crop', '100%x14+0+0', ')', '(', '+clone', '-gravity', 'south', '-crop', '100%x14+0+0', ')', '-delete', '0', '-append', '-colorspace', 'Gray', '-format', '%[fx:standard_deviation]', 'info:']);
    const sdv = parseFloat(r.stdout); if (sdv > 0.17) warnings.push(`kenar aktivitesi yüksek (taşma?): ${f} (${sdv.toFixed(2)})`);
  }
  return {errors, warnings, info};
};
if (require.main === module) {
  const id = normId(process.argv[2] ?? '');
  const r = qc(id, process.argv.find((a) => a.startsWith('--file='))?.split('=')[1]);
  r.info.forEach((x) => console.log('  ·', x)); r.warnings.forEach((w) => console.log('  uyarı:', w)); r.errors.forEach((e) => console.log('  HATA:', e));
  writeJson(`${workDir(id)}/qc.json`, r);
  console.log(`qc ${id}: ${r.errors.length ? 'BAŞARISIZ' : 'GEÇTİ'} (${r.errors.length} hata, ${r.warnings.length} uyarı)`);
  process.exit(r.errors.length ? 1 : 0);
}
