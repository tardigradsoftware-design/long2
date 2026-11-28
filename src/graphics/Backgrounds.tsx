import React, {useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {noise2D} from '@remotion/noise';
import {useStyle} from '../core/context';
import {rand} from '../core/ease';

const Aurora: React.FC = () => {
  const f = useCurrentFrame();
  const {width: W, height: H} = useVideoConfig();
  const st = useStyle();
  const blobs = [st.palette.accent, st.palette.accent, st.palette.accent2, st.palette.accent];
  return (
    <AbsoluteFill style={{background: `linear-gradient(160deg, ${st.palette.bg}, ${st.palette.bg2})`, overflow: 'hidden'}}>
      {blobs.map((c, i) => {
        const x = (0.5 + 0.38 * noise2D('ax' + i, f / 180, i)) * W, y = (0.5 + 0.38 * noise2D('ay' + i, f / 180, i + 9)) * H;
        const r = Math.max(W, H) * (i === 2 ? 0.22 : 0.34);
        return <div key={i} style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', background: `radial-gradient(circle, ${c}${c === st.palette.accent2 ? '30' : '48'} 0%, ${c}00 62%)`, filter: 'blur(40px)', mixBlendMode: 'screen'}} />;
      })}
    </AbsoluteFill>
  );
};
const Grid: React.FC<{size?: number}> = ({size = 80}) => {
  const f = useCurrentFrame();
  const st = useStyle();
  const o = (f * 0.4) % size;
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 30%, ${st.palette.bg2}, ${st.palette.bg})`}}>
      <AbsoluteFill style={{backgroundImage: `linear-gradient(${st.palette.line}88 1px, transparent 1px), linear-gradient(90deg, ${st.palette.line}88 1px, transparent 1px)`, backgroundSize: `${size}px ${size}px`, backgroundPosition: `${o}px ${o}px`, maskImage: 'radial-gradient(ellipse at center, #000 30%, transparent 85%)', WebkitMaskImage: 'radial-gradient(ellipse at center, #000 30%, transparent 85%)'}} />
    </AbsoluteFill>
  );
};
const Dots: React.FC = () => {
  const f = useCurrentFrame();
  const st = useStyle();
  return <AbsoluteFill style={{background: st.palette.bg, backgroundImage: `radial-gradient(${st.palette.line} 2.5px, transparent 3px)`, backgroundSize: '44px 44px', backgroundPosition: `${f * 0.3}px ${f * 0.3}px`}} />;
};
const Paper: React.FC = () => {
  const st = useStyle();
  return <AbsoluteFill style={{background: `radial-gradient(ellipse at 30% 20%, ${st.palette.surface}, ${st.palette.bg} 60%, ${st.palette.bg2})`}} />;
};
/** Stile uygun arka plan (override edilebilir). */
export const Background: React.FC<{kind?: 'gradient' | 'grid' | 'aurora' | 'paper' | 'dots' | 'solid'}> = ({kind}) => {
  const st = useStyle();
  switch (kind ?? st.look.bgKind) {
    case 'aurora': return <Aurora />;
    case 'grid': return <Grid />;
    case 'dots': return <Dots />;
    case 'paper': return <Paper />;
    case 'solid': return <AbsoluteFill style={{background: st.palette.bg}} />;
    default: return <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 35%, ${st.palette.bg2}, ${st.palette.bg} 75%)`}} />;
  }
};

/** Deterministik parçacık alanı (canvas yerine DOM değil: tek SVG). Yukarı süzülen ışıklar. */
export const ParticleField: React.FC<{count?: number; color?: string; speed?: number; size?: number; seed?: number; drift?: number}> = ({count = 70, color, speed = 0.6, size = 5, seed = 3, drift = 40}) => {
  const f = useCurrentFrame();
  const {width: W, height: H} = useVideoConfig();
  const st = useStyle();
  const c = color ?? st.palette.accent;
  const ps = useMemo(() => Array.from({length: count}, (_, i) => ({x: rand(seed + i) * W, y0: rand(seed + i * 2) * H, r: (0.4 + rand(seed + i * 3)) * size, sp: 0.4 + rand(seed + i * 5), ph: rand(seed + i * 7) * 6})), [count, seed, W, H, size]);
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0, mixBlendMode: 'screen'}}>
      {ps.map((p, i) => {
        const y = (((p.y0 - f * speed * p.sp * 2) % H) + H) % H;
        const x = p.x + Math.sin(f / 40 + p.ph) * drift;
        const tw = 0.5 + 0.5 * Math.sin(f / 15 + p.ph);
        return <circle key={i} cx={x} cy={y} r={p.r} fill={c} opacity={0.15 + 0.6 * tw} />;
      })}
    </svg>
  );
};
