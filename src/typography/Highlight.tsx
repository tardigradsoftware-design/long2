import React, {useMemo} from 'react';
import {useCurrentFrame} from 'remotion';
import rough from 'roughjs';
import {prog} from '../core/ease';
import {useStyle} from '../core/context';

type Kind = 'underline' | 'circle' | 'box' | 'marker' | 'strike';
/** Elle çizilmiş vurgu (roughjs) — SVG path'leri stroke-dashoffset ile çizilir. Deterministik seed. */
export const Highlight: React.FC<{children: React.ReactNode; kind?: Kind; delay?: number; color?: string; seed?: number; w: number; h: number; duration?: number}> = ({children, kind = 'underline', delay = 0, color, seed = 7, w, h, duration = 20}) => {
  const frame = useCurrentFrame();
  const st = useStyle();
  const c = color ?? st.palette.accent;
  const paths = useMemo(() => {
    const gen = rough.generator();
    const o = {seed, roughness: 1.6, strokeWidth: kind === 'marker' ? h * 0.5 : 5, stroke: c};
    const d = kind === 'underline' ? gen.line(4, h - 4, w - 4, h - 8, o)
      : kind === 'circle' ? gen.ellipse(w / 2, h / 2, w * 1.02, h * 1.1, {...o, roughness: 2})
      : kind === 'box' ? gen.rectangle(2, 2, w - 4, h - 4, o)
      : kind === 'strike' ? gen.line(0, h / 2, w, h / 2 - 4, o)
      : gen.line(6, h * 0.55, w - 6, h * 0.5, o);
    return gen.toPaths(d).map((x) => x.d);
  }, [kind, w, h, c, seed]);
  const t = prog(frame, delay, duration, 'out');
  return (
    <span style={{position: 'relative', display: 'inline-block', width: w, height: h}}>
      <svg width={w * 1.1} height={h * 1.2} style={{position: 'absolute', left: -w * 0.05, top: -h * 0.1, overflow: 'visible', opacity: kind === 'marker' ? 0.35 : 1}}>
        {paths.map((d, i) => (
          <path key={i} d={d} fill="none" stroke={c} strokeWidth={kind === 'marker' ? h * 0.5 : 5} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - t} />
        ))}
      </svg>
      <span style={{position: 'relative'}}>{children}</span>
    </span>
  );
};
