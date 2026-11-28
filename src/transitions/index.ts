import {fade} from '@remotion/transitions/fade';
import {wipe} from '@remotion/transitions/wipe';
import {linearTiming, springTiming, TransitionPresentation} from '@remotion/transitions';
import {blurZoom, glitch, iris, lightSweep, perspectiveFlip, shapeWipe, slice, split, TransitionName} from './presentations';
export * from './presentations';

/** İsimden sunum üretir (planlayıcı JSON'u bunu kullanır). `seed` deterministik varyasyon içindir. */
export const makePresentation = (name: TransitionName, seed = 1): TransitionPresentation<any> => {
  switch (name) {
    case 'wipe': return wipe({direction: seed % 2 ? 'from-left' : 'from-right'});
    case 'iris': return iris(0.3 + (seed % 5) * 0.1, 0.5);
    case 'slice': return slice(6 + (seed % 4) * 2, seed % 2 === 0);
    case 'shapeWipe': return shapeWipe(20 + (seed % 3) * 10);
    case 'glitch': return glitch(seed);
    case 'blurZoom': return blurZoom();
    case 'lightSweep': return lightSweep(100 + (seed % 3) * 20);
    case 'perspectiveFlip': return perspectiveFlip(seed % 2 ? 'y' : 'x');
    case 'split': return split(seed % 2 === 0);
    default: return fade();
  }
};
/** Süre HER ZAMAN `frames`'e eşit olmalı: Video.tsx zamanlaması (anlatım senkronu) buna dayanır. */
export const makeTiming = (name: TransitionName, frames: number) =>
  name === 'iris' || name === 'perspectiveFlip' ? springTiming({config: {damping: 200}, durationInFrames: frames}) : linearTiming({durationInFrames: frames});
