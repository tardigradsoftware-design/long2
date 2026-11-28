import React from 'react';
import type {TransitionPresentation, TransitionPresentationComponentProps} from '@remotion/transitions';
import {useVideoConfig} from 'remotion';
import {rand} from '../core/ease';

/** Geçiş dışındayken (p<=0 | p>=1) sunum hiçbir şey yapmaz: DOM'u çoğaltma/filtre yok (3D/Pixi sahneleri için kritik). */
const pass = (p: number) => p <= 0.0001 || p >= 0.9999;

/**
 * Özgün geçiş sunumları. Hepsi saf DOM/CSS (clip-path, filter, transform) — deneysel tarayıcı özelliği gerektirmez.
 * Kullanım: <TransitionSeries.Transition presentation={iris()} timing={...} />
 */
type P<T extends Record<string, unknown>> = TransitionPresentationComponentProps<T>;
const fill: React.CSSProperties = {position: 'absolute', inset: 0};

// --- Iris: daire açılır/kapanır (merkez parametreli) ---
const IrisC: React.FC<P<{cx: number; cy: number}>> = ({children, presentationProgress: p, presentationDirection: d, passedProps: {cx, cy}}) => {
  const {width: W, height: H} = useVideoConfig();
  if (pass(p)) return <div style={fill}>{children}</div>;
  // px cinsinden: en uzak köşeye mesafe (CSS % referansı çapraz olduğundan px kullanıyoruz)
  const R = Math.hypot(Math.max(cx, 1 - cx) * W, Math.max(cy, 1 - cy) * H) * 1.04;
  const clip = d === 'entering' ? `circle(${p * R}px at ${cx * W}px ${cy * H}px)` : undefined;
  return <div style={{...fill, clipPath: clip, zIndex: d === 'entering' ? 2 : 1}}>{children}</div>;
};
export const iris = (cx = 0.5, cy = 0.5): TransitionPresentation<{cx: number; cy: number}> => ({component: IrisC, props: {cx, cy}});

// --- Slice: dikey/yatay şeritler kaskad ile açılır ---
const SliceC: React.FC<P<{n: number; vertical: boolean}>> = ({children, presentationProgress: p, presentationDirection: d, passedProps: {n, vertical}}) => {
  if (pass(p)) return <div style={fill}>{children}</div>;
  if (d === 'exiting') return <div style={fill}>{children}</div>;
  const strips = Array.from({length: n}, (_, i) => {
    const local = Math.min(1, Math.max(0, p * (1 + 0.6) - (i / n) * 0.6));
    const a = (i / n) * 100, b = ((i + 1) / n) * 100;
    return vertical
      ? `${a}% 0, ${b}% 0, ${b}% ${local * 100}%, ${a}% ${local * 100}%`
      : `0 ${a}%, ${local * 100}% ${a}%, ${local * 100}% ${b}%, 0 ${b}%`;
  });
  return (
    <>
      {strips.map((poly, i) => (
        <div key={i} style={{...fill, zIndex: 2, clipPath: `polygon(${poly})`}}>{children}</div>
      ))}
    </>
  );
};
export const slice = (n = 8, vertical = true): TransitionPresentation<{n: number; vertical: boolean}> => ({component: SliceC, props: {n, vertical}});

// --- ShapeWipe: çapraz paralelkenar silme (eğim parametreli) ---
const ShapeC: React.FC<P<{skew: number}>> = ({children, presentationProgress: p, presentationDirection: d, passedProps: {skew}}) => {
  if (pass(p)) return <div style={fill}>{children}</div>;
  if (d === 'exiting') return <div style={fill}>{children}</div>;
  const x = -skew + p * (100 + skew * 2);
  return <div style={{...fill, zIndex: 2, clipPath: `polygon(0 0, ${x}% 0, ${x - skew}% 100%, 0 100%)`}}>{children}</div>;
};
export const shapeWipe = (skew = 25): TransitionPresentation<{skew: number}> => ({component: ShapeC, props: {skew}});

// --- Glitch: RGB kayması + yatay dilim ofsetleri, orta noktada sahne değişir ---
const GlitchC: React.FC<P<{seed: number}>> = ({children, presentationProgress: p, presentationDirection: d, passedProps: {seed}}) => {
  if (pass(p)) return <div style={fill}>{children}</div>;
  const strength = Math.sin(p * Math.PI);
  const show = d === 'entering' ? p >= 0.5 : p < 0.5;
  const f = Math.floor(p * 24);
  const bands = Array.from({length: 7}, (_, i) => ({top: rand(seed + i * 3 + f) * 90, h: 3 + rand(seed + i + f * 5) * 10, dx: (rand(seed + i * 7 + f * 2) - 0.5) * 220 * strength}));
  return (
    <div style={{...fill, opacity: show ? 1 : 0, zIndex: d === 'entering' ? 2 : 1}}>
      <div style={{...fill, filter: `drop-shadow(${6 * strength}px 0 0 #ff2a6d88) drop-shadow(${-6 * strength}px 0 0 #05d9e888)`}}>{children}</div>
      {strength > 0.05 && bands.map((b, i) => (
        <div key={i} style={{...fill, clipPath: `inset(${b.top}% 0 ${100 - b.top - b.h}% 0)`, transform: `translateX(${b.dx}px)`}}>{children}</div>
      ))}
    </div>
  );
};
export const glitch = (seed = 1): TransitionPresentation<{seed: number}> => ({component: GlitchC, props: {seed}});

// --- BlurZoom: çıkan sahne büyüyüp bulanır, giren sahne netleşerek yerine oturur ---
const BlurZoomC: React.FC<P<{zoom: number}>> = ({children, presentationProgress: p, presentationDirection: d, passedProps: {zoom}}) => {
  if (pass(p)) return <div style={fill}>{children}</div>;
  const out = d === 'exiting';
  const t = out ? p : 1 - p;
  const op = out ? 1 - Math.min(1, p * 1.6) : Math.min(1, p * 1.6);
  return <div style={{...fill, opacity: op, filter: `blur(${t * 28}px)`, transform: `scale(${out ? 1 + p * zoom : 1 + (1 - p) * -zoom * 0.5})`, zIndex: out ? 1 : 2}}>{children}</div>;
};
export const blurZoom = (zoom = 0.25): TransitionPresentation<{zoom: number}> => ({component: BlurZoomC, props: {zoom}});

// --- LightSweep: parlak bir ışık şeridi ekranı süpürür; altında sahne değişir ---
const LightC: React.FC<P<{angle: number; color: string}>> = ({children, presentationProgress: p, presentationDirection: d, passedProps: {angle, color}}) => {
  if (pass(p)) return <div style={fill}>{children}</div>;
  const x = -40 + p * 180;
  const show = d === 'entering' ? p >= 0.5 : p < 0.5;
  return (
    <div style={{...fill, opacity: show ? 1 : 0, zIndex: d === 'entering' ? 2 : 1}}>
      {children}
      <div style={{...fill, background: `linear-gradient(${angle}deg, transparent ${x - 28}%, ${color}aa ${x - 6}%, #ffffff ${x}%, ${color}aa ${x + 6}%, transparent ${x + 28}%)`, mixBlendMode: 'screen', opacity: Math.sin(p * Math.PI)}} />
    </div>
  );
};
export const lightSweep = (angle = 100, color = '#ffd27a'): TransitionPresentation<{angle: number; color: string}> => ({component: LightC, props: {angle, color}});

// --- PerspectiveFlip: 3D kapı çevirme ---
const FlipC: React.FC<P<{axis: 'x' | 'y'}>> = ({children, presentationProgress: p, presentationDirection: d, passedProps: {axis}}) => {
  if (pass(p)) return <div style={fill}>{children}</div>;
  const a = d === 'entering' ? (1 - p) * -90 : p * 90;
  const op = d === 'entering' ? (p > 0.4 ? 1 : 0) : p < 0.6 ? 1 : 0;
  return (
    <div style={{...fill, perspective: 1800}}>
      <div style={{...fill, opacity: op, transformOrigin: axis === 'y' ? (d === 'entering' ? 'left center' : 'right center') : 'center bottom', transform: axis === 'y' ? `rotateY(${a}deg)` : `rotateX(${-a}deg)`, backfaceVisibility: 'hidden'}}>{children}</div>
    </div>
  );
};
export const perspectiveFlip = (axis: 'x' | 'y' = 'y'): TransitionPresentation<{axis: 'x' | 'y'}> => ({component: FlipC, props: {axis}});

// --- Split: ekran ortadan ikiye açılır, altta yeni sahne ---
const SplitC: React.FC<P<{vertical: boolean}>> = ({children, presentationProgress: p, presentationDirection: d, passedProps: {vertical}}) => {
  if (pass(p)) return <div style={fill}>{children}</div>;
  if (d === 'entering') return <div style={{...fill, zIndex: 1}}>{children}</div>;
  const s = p * 51;
  const a = vertical ? `inset(0 ${50 + s}% 0 0)` : `inset(0 0 ${50 + s}% 0)`;
  const b = vertical ? `inset(0 0 0 ${50 + s}%)` : `inset(${50 + s}% 0 0 0)`;
  const mv = (sign: number) => (vertical ? `translateX(${sign * p * 12}%)` : `translateY(${sign * p * 12}%)`);
  return (
    <div style={{...fill, zIndex: 2}}>
      <div style={{...fill, clipPath: a, transform: mv(-1)}}>{children}</div>
      <div style={{...fill, clipPath: b, transform: mv(1)}}>{children}</div>
    </div>
  );
};
export const split = (vertical = true): TransitionPresentation<{vertical: boolean}> => ({component: SplitC, props: {vertical}});

export const TRANSITION_NAMES = ['fade', 'wipe', 'iris', 'slice', 'shapeWipe', 'glitch', 'blurZoom', 'lightSweep', 'perspectiveFlip', 'split'] as const;
export type TransitionName = (typeof TRANSITION_NAMES)[number];
