import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {TransitionSeries} from '@remotion/transitions';
import {Plan} from './plan/schema';
import type {Alignment, AlignedWord} from './audio/types';
import {StyleProvider, Fill, PortraitCtx} from './core/context';
import {Background} from './graphics/Backgrounds';
import {SCENES, sceneBgKind} from './scenes/kinds';
import {makePresentation, makeTiming} from './transitions';
import {Finish} from './fx/Fx';
import {Subtitles} from './typography/Subtitles';

export type VideoProps = {plan: Plan; alignment: Alignment};
export type SceneTiming = {start: number; end: number; lead: number; length: number; trans: number};

/** Plan + hizalama -> sahne zamanlaması. Sahne i, kendi ilk cümlesinin başladığı karede başlar;
 *  geçiş, bir sonraki sahnenin anlatımı başlamadan BİTECEK şekilde önceden yerleştirilir. */
export const computeTimings = (plan: Plan, al: Alignment): SceneTiming[] => {
  const idx = new Map(al.sentences.map((s, i) => [s.i, i]));
  const start = plan.scenes.map((sc, k) => (k === 0 ? 0 : al.sentences[idx.get(sc.from)!].startFrame));
  const end = plan.scenes.map((_, k) => (k === plan.scenes.length - 1 ? al.durationFrames : start[k + 1]));
  const trans = plan.scenes.map((sc, k) => (k === 0 ? 0 : sc.transition?.frames ?? 0));
  return plan.scenes.map((_, k) => {
    const lead = trans[k];
    const nextT = k < plan.scenes.length - 1 ? trans[k + 1] : 0;
    // scene k, [start-lead, end] aralığını kaplar; TransitionSeries düzeni: Σ(len) - Σ(trans) = toplam süre
    return {start: start[k], end: end[k], lead, trans: nextT, length: end[k] - start[k] + lead};
  });
};
export const totalFrames = (al: Alignment) => al.durationFrames;

export const wordsFor = (al: Alignment, from: string, to: string, offset: number): AlignedWord[] => {
  const a = al.sentences.findIndex((s) => s.i === from), b = al.sentences.findIndex((s) => s.i === to);
  return al.sentences.slice(a, b + 1).flatMap((s) => s.words).map((w) => ({...w, startFrame: w.startFrame - offset, endFrame: w.endFrame - offset}));
};
export const textFor = (al: Alignment, from: string, to: string) => {
  const a = al.sentences.findIndex((s) => s.i === from), b = al.sentences.findIndex((s) => s.i === to);
  return al.sentences.slice(a, b + 1).map((s) => s.t).join(' ');
};

/** Sahneler 1920x1080 tasarım tuvalinde çizilir. Dikey çıktıda (ör. 1080x1920) tuval genişliğe ölçeklenip dikeyde ortalanır;
 *  arka plan/efektler tam kadrajı kaplar. 4K için kompozisyonu değil render `scale`ini (2x) kullanın. */
const Stage: React.FC<{children: React.ReactNode; bg?: ReturnType<typeof sceneBgKind>}> = ({children, bg}) => {
  const {width, height} = useVideoConfig();
  if (width >= height) return <>{children}</>;
  const k = width / 1920;
  return (
    <PortraitCtx.Provider value>
      <Background kind={bg} />
      <div style={{position: 'absolute', left: 0, top: (height - 1080 * k) / 2, width: 1920, height: 1080, transform: `scale(${k})`, transformOrigin: '0 0'}}>{children}</div>
    </PortraitCtx.Provider>
  );
};

export const Video: React.FC<VideoProps> = ({plan, alignment}) => {
  const T = computeTimings(plan, alignment);
  return (
    <StyleProvider style={plan.style}>
      <Fill>
        <TransitionSeries>
          {plan.scenes.flatMap((sc, k) => {
            const t = T[k];
            const Scene = SCENES[sc.kind];
            const els: React.ReactNode[] = [];
            if (k > 0 && sc.transition) els.push(<TransitionSeries.Transition key={`t${k}`} presentation={makePresentation(sc.transition.name, k)} timing={makeTiming(sc.transition.name, sc.transition.frames)} />);
            els.push(
              <TransitionSeries.Sequence key={`s${k}`} durationInFrames={t.length}>
                {/* Yerel kare 0 = geçişin başladığı an (gelen sahne hemen görünür). Kelime kareleri `lead` kadar kaydırılır -> anlatımla senkron. */}
                <AbsoluteFill>
                  <Stage bg={sceneBgKind(sc)}>
                  <Scene scene={sc} words={wordsFor(alignment, sc.from, sc.to, t.start - t.lead)} duration={t.length} text={textFor(alignment, sc.from, sc.to)} />
                  </Stage>
                </AbsoluteFill>
              </TransitionSeries.Sequence>,
            );
            return els;
          })}
        </TransitionSeries>
        <Finish />
        {plan.subtitles.enabled && <Subtitles sentences={alignment.sentences} wordsPerPage={plan.subtitles.wordsPerPage} box={plan.subtitles.box} />}
      </Fill>
    </StyleProvider>
  );
};
