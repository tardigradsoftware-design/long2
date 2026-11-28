import React from 'react';
import {useCurrentFrame} from 'remotion';
import {noise2D} from '@remotion/noise';
import {ease, lerp, prog} from '../core/ease';

export type Move = 'push' | 'pull' | 'panLeft' | 'panRight' | 'tiltUp' | 'tiltDown' | 'drift' | 'static';

/**
 * Sanal kamera: çocukları tek bir dönüşüm katmanında hareket ettirir.
 * `duration` sahnenin kare süresi (yerel kare 0..duration). `handheld` ince noise titreşimi ekler.
 */
export const Camera: React.FC<{children: React.ReactNode; move?: Move; amount?: number; duration: number; handheld?: number; origin?: string; easing?: keyof typeof ease; roll?: number}> = ({children, move = 'push', amount = 0.08, duration, handheld = 0, origin = '50% 50%', easing = 'inOut', roll = 0}) => {
  const f = useCurrentFrame();
  const t = prog(f, 0, duration, easing);
  let s = 1, x = 0, y = 0;
  switch (move) {
    case 'push': s = lerp(1, 1 + amount, t); break;
    case 'pull': s = lerp(1 + amount, 1, t); break;
    case 'panLeft': s = 1 + amount; x = lerp(amount * 600, -amount * 600, t); break;
    case 'panRight': s = 1 + amount; x = lerp(-amount * 600, amount * 600, t); break;
    case 'tiltUp': s = 1 + amount; y = lerp(amount * 400, -amount * 400, t); break;
    case 'tiltDown': s = 1 + amount; y = lerp(-amount * 400, amount * 400, t); break;
    case 'drift': s = 1 + amount; x = Math.sin(f / 70) * amount * 300; y = Math.cos(f / 90) * amount * 200; break;
  }
  const hx = handheld ? noise2D('hx', f / 28, 0) * handheld * 18 : 0;
  const hy = handheld ? noise2D('hy', f / 28, 3) * handheld * 12 : 0;
  const hr = handheld ? noise2D('hr', f / 40, 7) * handheld * 0.6 : 0;
  return (
    <div style={{position: 'absolute', inset: 0, transformOrigin: origin, transform: `translate(${x + hx}px, ${y + hy}px) scale(${s}) rotate(${hr + roll * t}deg)`}}>{children}</div>
  );
};

/** Paralaks: derinliğe (0=uzak, 1=yakın) göre katmanlar farklı hızda kayar. Kamera x/y -1..1. */
export const Parallax: React.FC<{layers: {node: React.ReactNode; depth: number}[]; camX?: number; camY?: number; range?: number; duration?: number}> = ({layers, camX, camY, range = 140, duration = 120}) => {
  const f = useCurrentFrame();
  const t = prog(f, 0, duration, 'inOut');
  const cx = camX ?? lerp(-1, 1, t), cy = camY ?? 0;
  return (
    <div style={{position: 'absolute', inset: 0}}>
      {layers.map((l, i) => (
        <div key={i} style={{position: 'absolute', inset: 0, transform: `translate(${-cx * range * l.depth}px, ${-cy * range * l.depth}px) scale(${1 + l.depth * 0.06})`}}>{l.node}</div>
      ))}
    </div>
  );
};

/** Odak çekme: blur'dan netliğe (veya tersi) — derinlik hissi. */
export const FocusPull: React.FC<{children: React.ReactNode; from?: number; to?: number; at?: number; duration?: number}> = ({children, from = 18, to = 0, at = 0, duration = 24}) => {
  const f = useCurrentFrame();
  const t = prog(f, at, duration, 'out');
  return <div style={{position: 'absolute', inset: 0, filter: `blur(${lerp(from, to, t)}px)`}}>{children}</div>;
};
