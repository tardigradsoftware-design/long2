import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {normId, p, workDir} from './lib';

/**
 * Teslim:  (1) R2_* tanımlıysa Cloudflare R2'ye yükle + 7 günlük presigned link,
 *          (2) yoksa MP4 < 95 MB ise `render/<ID>` dalına (yalnızca video+kapak+kontakt) commit/push; büyükse CRF+2 ile yeniden kodla.
 * --dry-run: ne yapılacağını yazar, hiçbir şey göndermez.   NOT: render/<ID> dalı push'u açık izin gerektirir.
 */
const sh = (cmd: string, args: string[], cwd?: string) => spawnSync(cmd, args, {encoding: 'utf8', cwd});
const id = normId(process.argv[2] ?? '');
const dry = process.argv.includes('--dry-run');
const mp4 = p('out', `${id}.mp4`);
const extra = [`${id}_thumb.png`, `${id}_contact.jpg`, `${id}_chapters.txt`, `${id}_endscreen.txt`].map((f) => p('out', f)).filter(fs.existsSync);
if (!fs.existsSync(mp4)) { console.error(`HATA: ${mp4} yok`); process.exit(1); }
const {R2_ACCOUNT_ID: acc, R2_ACCESS_KEY_ID: key, R2_SECRET_ACCESS_KEY: sec, R2_BUCKET: bucket} = process.env;
const mb = () => fs.statSync(mp4).size / 1048576;

if (acc && key && sec && bucket) {
  const ep = `https://${acc}.r2.cloudflarestorage.com`;
  const env = {...process.env, AWS_ACCESS_KEY_ID: key, AWS_SECRET_ACCESS_KEY: sec, AWS_DEFAULT_REGION: 'auto'};
  if (dry) { console.log(`publish ${id}: [dry-run] R2 yükleme -> s3://${bucket}/${id}/ (${[mp4, ...extra].length} dosya)`); process.exit(0); }
  for (const f of [mp4, ...extra]) { const r = spawnSync('aws', ['s3', 'cp', f, `s3://${bucket}/${id}/${path.basename(f)}`, '--endpoint-url', ep], {encoding: 'utf8', env}); if (r.status !== 0) { console.error('HATA aws cp:', r.stderr.split('\n').slice(-5).join('\n')); process.exit(1); } }
  const url = spawnSync('aws', ['s3', 'presign', `s3://${bucket}/${id}/${path.basename(mp4)}`, '--expires-in', String(7 * 24 * 3600), '--endpoint-url', ep], {encoding: 'utf8', env}).stdout.trim();
  console.log(`publish ${id}: R2 yüklendi. 7 günlük link:\n${url}`);
} else {
  let tries = 0;
  while (mb() > 95 && tries < 6) { // CRF +2 ile yeniden kodla
    const tmp = mp4 + '.re.mp4';
    const crf = 20 + 2 * (tries + 1);
    if (dry) { console.log(`publish ${id}: [dry-run] ${mb().toFixed(1)}MB > 95MB, CRF ${crf} ile yeniden kodlanacak`); process.exit(0); }
    const r = sh('ffmpeg', ['-y', '-v', 'error', '-i', mp4, '-c:v', 'libx264', '-crf', String(crf), '-preset', 'slow', '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-movflags', '+faststart', tmp]);
    if (r.status !== 0) { console.error('HATA ffmpeg:', r.stderr.slice(-300)); process.exit(1); }
    fs.renameSync(tmp, mp4); tries++;
  }
  if (mb() > 95) { console.error(`HATA: ${mb().toFixed(1)}MB hâlâ > 95MB; R2 tanımlayın.`); process.exit(1); }
  const branch = `render/${id}`;
  if (dry) { console.log(`publish ${id}: [dry-run] ${mb().toFixed(1)}MB; '${branch}' dalına ${1 + extra.length} dosya commit/push edilecek (açık izin gerekir)`); process.exit(0); }
  const wt = fs.mkdtempSync(path.join(os.tmpdir(), 'wt-'));
  const g = (...a: string[]) => sh('git', a, wt);
  sh('git', ['worktree', 'add', '--detach', wt]);
  g('checkout', '--orphan', branch); g('rm', '-rf', '.');
  for (const f of [mp4, ...extra]) fs.copyFileSync(f, path.join(wt, path.basename(f)));
  g('add', '-A'); g('commit', '-q', '-m', `render ${id}`);
  const pr = g('push', '-u', 'origin', branch);
  sh('git', ['worktree', 'remove', '--force', wt]);
  if (pr.status !== 0) { console.error('HATA push:', pr.stderr.split('\n').slice(-4).join('\n')); process.exit(1); }
  console.log(`publish ${id}: ${mb().toFixed(1)}MB '${branch}' dalına push edildi. İndirdikten sonra dalı silebilirsiniz: git push origin --delete ${branch}`);
}
