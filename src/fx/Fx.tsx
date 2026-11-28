import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {useStyle} from '../core/context';

/** Film greni: feTurbulence, her karede farklı seed (deterministik). Okunabilirliği bozmaz (düşük opaklık). */
export const Grain: React.FC<{amount?: number}> = ({amount}) => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const st = useStyle();
  const a = amount ?? st.look.grain;
  if (a <= 0) return null;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'overlay', opacity: Math.min(1, a * 5)}}>
      <svg width={width} height={height}>
        <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed={f % 60} stitchTiles="stitch" /><feColorMatrix type="saturate" values="0" /></filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>
    </AbsoluteFill>
  );
};
export const Vignette: React.FC<{amount?: number}> = ({amount}) => {
  const st = useStyle();
  const a = amount ?? st.look.vignette;
  if (a <= 0) return null;
  return <AbsoluteFill style={{pointerEvents: 'none', background: `radial-gradient(ellipse at center, transparent 45%, rgba(0,0,0,${a}) 100%)`}} />;
};
export const Scanlines: React.FC<{opacity?: number}> = ({opacity = 0.12}) => (
  <AbsoluteFill style={{pointerEvents: 'none', backgroundImage: 'repeating-linear-gradient(0deg, rgba(0,0,0,1) 0 1px, transparent 1px 4px)', opacity, mixBlendMode: 'multiply'}} />
);
/** Dönen ışık huzmeleri (conic gradient maskesi). */
export const LightRays: React.FC<{color?: string; x?: number; y?: number; opacity?: number; speed?: number}> = ({color, x = 50, y = -10, opacity = 0.28, speed = 0.12}) => {
  const f = useCurrentFrame();
  const st = useStyle();
  const c = color ?? st.palette.accent;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'screen', opacity, background: `repeating-conic-gradient(from ${f * speed}deg at ${x}% ${y}%, ${c}00 0deg, ${c}ff 4deg, ${c}00 9deg, ${c}00 18deg)`, maskImage: `radial-gradient(ellipse at ${x}% ${y}%, #000 0%, transparent 70%)`, WebkitMaskImage: `radial-gradient(ellipse at ${x}% ${y}%, #000 0%, transparent 70%)`}} />
  );
};
export const Glow: React.FC<{children: React.ReactNode; color?: string; radius?: number; strength?: number}> = ({children, color, radius = 24, strength = 0.8}) => {
  const st = useStyle();
  const c = color ?? st.palette.accent;
  return <div style={{filter: `drop-shadow(0 0 ${radius}px ${c}${Math.round(strength * 255).toString(16).padStart(2, '0')})`, display: 'contents'}}>{children}</div>;
};
/** Kromatik sapma: çocukları R/B kanallarına ayırır. */
export const ChromaticAberration: React.FC<{children: React.ReactNode; amount?: number}> = ({children, amount = 4}) => (
  <div style={{position: 'absolute', inset: 0, filter: `drop-shadow(${amount}px 0 0 #ff2a6d66) drop-shadow(${-amount}px 0 0 #05d9e866)`}}>{children}</div>
);
/** Glitch katmanı: belirli karelerde yatay dilim ofseti (ani, kısa). */
export const GlitchBurst: React.FC<{children: React.ReactNode; at: number; duration?: number; strength?: number}> = ({children, at, duration = 8, strength = 1}) => {
  const f = useCurrentFrame();
  const on = f >= at && f < at + duration;
  if (!on) return <>{children}</>;
  const k = f - at;
  const bands = [0, 1, 2, 3].map((i) => ({top: ((k * 37 + i * 29) % 80), h: 4 + ((k * 13 + i * 7) % 9), dx: (((k * 53 + i * 31) % 100) - 50) * 3 * strength}));
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <ChromaticAberration amount={6 * strength}>{children}</ChromaticAberration>
      {bands.map((b, i) => (<div key={i} style={{position: 'absolute', inset: 0, clipPath: `inset(${b.top}% 0 ${100 - b.top - b.h}% 0)`, transform: `translateX(${b.dx}px)`}}>{children}</div>))}
    </div>
  );
};
/** Tek çağrıda stile göre son-işlem (greń + vinyet). */
export const Finish: React.FC = () => (<><Vignette /><Grain /></>);
