import fs from 'node:fs';
import {renderStill} from '@remotion/renderer';
import {FPS, normId, p, readJson, workDir} from './lib';
import {common, getComp} from './renderer';
import {computeTimings} from '../src/Video';

/** Ek çıktılar: <ID>_thumb.png (1280x720), <ID>_contact.jpg, <ID>_chapters.txt, <ID>_endscreen.txt */
const ts = (frames: number) => { const s = Math.floor(frames / FPS), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60; return h ? `${h}:${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}` : `${m}:${String(r).padStart(2, '0')}`; };
export const extras = async (id: string) => {
  const W = workDir(id);
  fs.mkdirSync(p('out'), {recursive: true});
  const {serveUrl, comp, props} = await getComp(id);
  const plan = props.plan as any, al = props.alignment as any;
  const T = computeTimings(plan, al);
  // kapak: ilk sahnenin başlığı oturmuş karesi (veya ilk başlıklı sahne)
  const k0 = Math.max(0, plan.scenes.findIndex((s: any) => s.props?.title));
  const thumbFrame = Math.min(comp.durationInFrames - 1, T[k0].start + Math.round(Math.min(60, (T[k0].end - T[k0].start) * 0.8)));
  await renderStill({composition: comp, serveUrl, frame: thumbFrame, output: p('out', `${id}_thumb.png`), imageFormat: 'png', scale: 1280 / comp.width, inputProps: props, ...common});
  if (fs.existsSync(`${W}/contact.jpg`)) fs.copyFileSync(`${W}/contact.jpg`, p('out', `${id}_contact.jpg`));
  // bölümler: başlıklı, ≥15 sn arayla; YouTube için ≥3 bölüm ve ilki 0:00
  const CH_KINDS = new Set(['open', 'process', 'data', 'comparison', 'timeline', 'mockup', 'solution', 'problem', 'reveal', 'editorial']);
  const ch: {at: number; title: string}[] = [{at: 0, title: String(plan.scenes[0].props?.title ?? plan.topic ?? id)}];
  plan.scenes.forEach((sc: any, k: number) => {
    const t = sc.props?.title ?? sc.props?.callout; if (k === 0 || !t || !CH_KINDS.has(sc.kind) || t.startsWith('_todo')) return;
    if (T[k].start - ch[ch.length - 1].at >= 15 * FPS && al.durationFrames - T[k].start > 10 * FPS) ch.push({at: T[k].start, title: t});
  });
  fs.writeFileSync(p('out', `${id}_chapters.txt`), ch.length >= 3 ? ch.map((c) => `${ts(c.at)} ${c.title}`).join('\n') + '\n' : `# ${ch.length} bölüm bulundu; YouTube için en az 3 gerekir (bölümler eklenmedi)\n`);
  // bitiş ekranı: son 20 sn
  const es = Math.max(0, al.durationFrames - 20 * FPS);
  fs.writeFileSync(p('out', `${id}_endscreen.txt`), [`Bitiş ekranı başlangıcı: ${ts(es)} (son 20 sn)`, `Önerilen video: ${plan.endScreen?.id ?? '(yok)'}`, 'Yerleşim (1920x1080 tuvalde, CTA sahnesindeki kesikli kutular):', '  Video öğesi 1: sol alt  (x=110,y=640,w=800,h=380)', '  Video öğesi 2: sağ alt  (x=1010,y=640,w=800,h=380)', '  Abone ol öğesi: üst orta (CTA düğmesinin üstü)'].join('\n') + '\n');
  return {thumbFrame, chapters: ch.length};
};
if (require.main === module) extras(normId(process.argv[2] ?? '')).then((r) => console.log(`extras: kapak kare ${r.thumbFrame}, ${r.chapters} bölüm`)).catch((e) => { console.error('HATA extras:', e.message); process.exit(1); });
