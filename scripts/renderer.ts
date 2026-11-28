import fs from 'node:fs';
import {bundle} from '@remotion/bundler';
import {selectComposition} from '@remotion/renderer';
import {p, readJson, workDir} from './lib';

export const CHROMIUM = fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined;
export const chromiumOptions = process.env.RENDER_GL === 'none' ? {} : {gl: (process.env.RENDER_GL ?? 'swangle') as 'swangle'};
export const common = {browserExecutable: CHROMIUM, chromiumOptions, logLevel: 'error' as const};

let cached: string | undefined;
export const getBundle = async () => (cached ??= await bundle({entryPoint: p('src', 'index.ts'), publicDir: p('public')}));

/** SHOWCASE: sentetik fixture. Diğer ID'ler: work/<ID>/plan.json + alignment.json */
export const loadProps = async (id: string) => {
  if (id === 'SHOWCASE') {
    const m = await import('../src/fixtures/showcase');
    return {compId: 'Showcase', props: {plan: m.showcasePlan, alignment: m.showcaseAlignment}};
  }
  const W = workDir(id);
  return {compId: 'Video', props: {plan: readJson(`${W}/plan.json`), alignment: readJson(`${W}/alignment.json`)}};
};
export const getComp = async (id: string) => {
  const {compId, props} = await loadProps(id);
  const serveUrl = await getBundle();
  const comp = await selectComposition({serveUrl, id: compId, inputProps: props, ...common});
  return {serveUrl, comp, props};
};
