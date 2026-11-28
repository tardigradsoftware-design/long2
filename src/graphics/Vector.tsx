import React, {useMemo} from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {evolvePath, interpolatePath} from '@remotion/paths';
import {noise2D} from '@remotion/noise';
import {prog} from '../core/ease';
import {useStyle} from '../core/context';

/** Çizgi çizimi: path'i 0→1 çizer (evolvePath). */
export const LineDraw: React.FC<{d: string; delay?: number; duration?: number; stroke?: string; width?: number; fill?: string; viewBox: string; w?: number; h?: number; glow?: boolean}> = ({d, delay = 0, duration = 40, stroke, width = 6, fill = 'none', viewBox, w, h, glow}) => {
  const f = useCurrentFrame();
  const st = useStyle();
  const t = prog(f, delay, duration, 'inOut');
  const ev = useMemo(() => evolvePath(t, d), [t, d]);
  return (
    <svg viewBox={viewBox} width={w} height={h} style={{overflow: 'visible', filter: glow ? `drop-shadow(0 0 12px ${stroke ?? st.palette.accent})` : undefined}}>
      <path d={d} fill={fill} stroke={stroke ?? st.palette.accent} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={ev.strokeDasharray} strokeDashoffset={ev.strokeDashoffset} />
    </svg>
  );
};

/** Şekil dönüşümü: iki path arasında interpolasyon (aynı komut yapısı gerekmez, interpolatePath halleder). */
export const ShapeMorph: React.FC<{from: string; to: string; at?: number; duration?: number; fill?: string; viewBox: string; w?: number; h?: number}> = ({from, to, at = 0, duration = 30, fill, viewBox, w, h}) => {
  const f = useCurrentFrame();
  const st = useStyle();
  const t = prog(f, at, duration, 'inOut');
  return (<svg viewBox={viewBox} width={w} height={h}><path d={interpolatePath(t, from, to)} fill={fill ?? st.palette.accent} /></svg>);
};

/** Organik blob: noise ile nefes alan kapalı eğri. */
export const Blob: React.FC<{size?: number; color?: string; seed?: string; points?: number; wobble?: number; opacity?: number}> = ({size = 600, color, seed = 'b', points = 8, wobble = 0.22, opacity = 0.9}) => {
  const f = useCurrentFrame();
  const st = useStyle();
  const r = size / 2;
  const pts = Array.from({length: points}, (_, i) => {
    const a = (i / points) * Math.PI * 2;
    const rr = r * (1 + wobble * noise2D(seed + i, f / 90, i));
    return [r + Math.cos(a) * rr, r + Math.sin(a) * rr] as const;
  });
  const d = pts.map((p, i) => {
    const n = pts[(i + 1) % pts.length], pr = pts[(i - 1 + pts.length) % pts.length];
    const nn = pts[(i + 2) % pts.length];
    const c1 = [p[0] + (n[0] - pr[0]) / 6, p[1] + (n[1] - pr[1]) / 6], c2 = [n[0] - (nn[0] - p[0]) / 6, n[1] - (nn[1] - p[1]) / 6];
    return `${i === 0 ? `M${p[0]},${p[1]}` : ''} C${c1[0]},${c1[1]} ${c2[0]},${c2[1]} ${n[0]},${n[1]}`;
  }).join(' ') + 'Z';
  return (<svg width={size} height={size} style={{overflow: 'visible', opacity}}><path d={d} fill={color ?? st.palette.accent} /></svg>);
};

/** Dalgalı katmanlı çizgiler (akışkan hareket). */
export const WaveLines: React.FC<{lines?: number; color?: string; amp?: number; y?: number}> = ({lines = 9, color, amp = 80, y = 0.55}) => {
  const f = useCurrentFrame();
  const {width: W, height: H} = useVideoConfig();
  const st = useStyle();
  const c = color ?? st.palette.accent2;
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: 0.7}}>
      {Array.from({length: lines}, (_, k) => {
        const pts = Array.from({length: 49}, (_, i) => {
          const x = (i / 48) * W;
          const yy = H * y + k * 14 + amp * noise2D('w' + k, i / 14 + f / 110, k * 0.3) * (0.5 + k / lines);
          return `${i ? 'L' : 'M'}${x},${yy}`;
        }).join(' ');
        return <path key={k} d={pts} fill="none" stroke={c} strokeWidth={2} opacity={0.15 + (k / lines) * 0.6} />;
      })}
    </svg>
  );
};

/** Eşmerkezli halkalar — nabız / yayılma metaforu. */
export const Rings: React.FC<{count?: number; color?: string; period?: number; maxR?: number}> = ({count = 4, color, period = 90, maxR = 600}) => {
  const f = useCurrentFrame();
  const st = useStyle();
  const c = color ?? st.palette.accent;
  return (
    <svg width={maxR * 2} height={maxR * 2} style={{overflow: 'visible'}}>
      {Array.from({length: count}, (_, i) => {
        const t = ((f + (i * period) / count) % period) / period;
        return <circle key={i} cx={maxR} cy={maxR} r={t * maxR} fill="none" stroke={c} strokeWidth={4} opacity={(1 - t) * 0.8} />;
      })}
    </svg>
  );
};
