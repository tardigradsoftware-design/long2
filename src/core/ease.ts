import {Easing, interpolate, spring, SpringConfig} from 'remotion';

/** Küratörlü easing seti — "rastgele" hareket yerine kasıtlı karakter. */
export const ease = {
  out: Easing.bezier(0.16, 1, 0.3, 1), // expoOut: hızlı giriş, yumuşak iniş
  inOut: Easing.bezier(0.65, 0, 0.35, 1), // sakin, sinematik
  snap: Easing.bezier(0.2, 0.9, 0.1, 1), // sert vurgu
  in: Easing.bezier(0.7, 0, 0.84, 0), // çıkışlar
  back: Easing.bezier(0.34, 1.56, 0.64, 1), // hafif taşma (oyuncu)
  linear: Easing.linear,
};
export type EaseName = keyof typeof ease;

export const springs: Record<string, Partial<SpringConfig>> = {
  smooth: {damping: 200},
  snappy: {damping: 20, stiffness: 200},
  bouncy: {damping: 12, stiffness: 140},
  heavy: {damping: 30, stiffness: 90, mass: 1.4},
};

/** 0→1 ilerleme; startFrame'den itibaren duration karede, easing ile. */
export const prog = (frame: number, start: number, duration: number, e: EaseName = 'out') =>
  interpolate(frame, [start, start + duration], [0, 1], {
    easing: ease[e],
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

export const sprg = (frame: number, fps: number, delay = 0, kind: keyof typeof springs = 'smooth', durationInFrames?: number) =>
  spring({frame: frame - delay, fps, config: springs[kind], durationInFrames});

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** Deterministik sözde-rastgele (render'lar arası aynı sonuç). */
export const rand = (seed: number) => {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};
