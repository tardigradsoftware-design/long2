import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
import {renderStill} from '@remotion/renderer';
import {workDir, normId} from './lib';
import {common, getComp} from './renderer';
import {computeTimings} from '../src/Video';

/** Her sahnenin ortasından tek kare + tek kontakt sayfası (4 sütun). Kullanım: stills.ts <ID|SHOWCASE> */
const raw = process.argv[2] ?? '';
const TRANS = process.argv.includes('--transitions'); // geçiş ortası kareler
const id = raw === 'SHOWCASE' ? raw : normId(raw);
(async () => {
  const W = workDir(id);
  const dir = `${W}/${TRANS ? 'stills_t' : 'stills'}`;
  fs.rmSync(dir, {recursive: true, force: true}); fs.mkdirSync(dir, {recursive: true});
  const {serveUrl, comp, props} = await getComp(id);
  const T = computeTimings(props.plan as any, props.alignment as any);
  const files: string[] = [];
  for (let k = 0; k < T.length; k++) {
    // sahne içinde anlatımın ortasına yakın kare (animasyonlar oturmuş)
    if (TRANS && !(k > 0 && T[k].lead > 0)) continue;
    const frame = TRANS ? Math.round(T[k].start - T[k].lead / 2) : Math.min(comp.durationInFrames - 1, Math.round(T[k].start + (T[k].end - T[k].start) * 0.7));
    const out = `${dir}/${String(k).padStart(2, '0')}_${TRANS ? (props.plan as any).scenes[k].transition.name : (props.plan as any).scenes[k].kind}.jpg`;
    await renderStill({composition: comp, serveUrl, frame, output: out, imageFormat: 'jpeg', jpegQuality: 80, inputProps: props, ...common});
    files.push(out);
  }
  const contact = `${W}/${TRANS ? 'contact_transitions' : 'contact'}.jpg`;
  const r = spawnSync('montage', [...files, '-tile', '4x', '-geometry', '480x270+6+6', '-background', '#111', '-label', '%t', '-pointsize', '14', '-fill', 'white', contact], {encoding: 'utf8'});
  if (r.status !== 0) { console.error(r.stderr); process.exit(1); }
  console.log(`stills: ${files.length} kare -> ${contact}`);
})();
