import type {Alignment} from './types';
/** Test/Showcase için sentetik hizalama (gerçek ses yok): kelime başına sabit süre + cümle sonu duraklaması. */
export const syntheticAlignment = (id: string, sentences: string[], fps = 30, secPerWord = 0.4, pauseSec = 0.35): Alignment => {
  let t = 0;
  const out = sentences.map((txt, i) => {
    const ws = txt.split(/\s+/);
    const words = ws.map((w, k) => ({w, startFrame: Math.round((t + k * secPerWord) * fps), endFrame: Math.round((t + (k + 0.85) * secPerWord) * fps), matched: true}));
    const startFrame = words[0].startFrame, endFrame = words[words.length - 1].endFrame;
    t += ws.length * secPerWord + pauseSec;
    return {i: `s${i + 1}`, t: txt, startFrame, endFrame, conf: 1, words};
  });
  return {id, fps, durationFrames: Math.round(t * fps), conf: 1, lowConf: [], sentences: out};
};
