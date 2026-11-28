import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {prog, sprg} from '../core/ease';
import {useStyle} from '../core/context';

export type SplitMode = 'chars' | 'words' | 'lines';
export type RevealKind = 'rise' | 'fade' | 'blur' | 'scale' | 'drop' | 'mask';

interface Props {
  text: string;
  mode?: SplitMode;
  reveal?: RevealKind;
  delay?: number; // kare
  stagger?: number; // kare (stilin motion.stagger varsayılan)
  size?: number;
  weight?: number;
  font?: 'display' | 'body' | 'mono';
  color?: string;
  align?: 'left' | 'center' | 'right';
  lineHeight?: number;
  letterSpacing?: number;
  style?: React.CSSProperties;
  /** vurgulanacak kelimeler (küçük harf eşleşmesi) */
  emphasize?: string[];
  emphasisColor?: string;
}

/** Karakter/kelime/satır bazlı reveal. Maske tipi overflow:hidden ile "yukarıdan çıkar". */
export const SplitText: React.FC<Props> = ({text, mode = 'words', reveal = 'rise', delay = 0, stagger, size = 72, weight = 700, font = 'display', color, align = 'left', lineHeight = 1.12, letterSpacing = 0, style, emphasize = [], emphasisColor}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const st = useStyle();
  const gap = stagger ?? st.motion.stagger * (mode === 'chars' ? 0.35 : 1);
  const tokens = mode === 'chars' ? Array.from(text) : mode === 'words' ? text.split(/(\s+)/) : text.split('\n');
  let idx = 0;
  const em = new Set(emphasize.map((e) => e.toLocaleLowerCase('tr')));
  return (
    <div style={{fontFamily: st.fonts[font], fontSize: size, fontWeight: weight, color: color ?? st.palette.fg, textAlign: align, lineHeight, letterSpacing, whiteSpace: mode === 'lines' ? 'pre' : 'pre-wrap', ...style}}>
      {tokens.map((t, k) => {
        if (/^\s+$/.test(t)) return <span key={k}>{t}</span>;
        const i = idx++;
        const p = sprg(frame, fps, delay + i * gap, st.motion.spring === 'heavy' ? 'smooth' : st.motion.spring, 28);
        const q = prog(frame, delay + i * gap, 18, st.motion.enter);
        const isEm = em.has(t.replace(/[.,!?:;"”’']/g, '').toLocaleLowerCase('tr'));
        const base: React.CSSProperties = {display: 'inline-block', color: isEm ? emphasisColor ?? st.palette.accent : undefined, whiteSpace: 'pre'};
        let inner: React.CSSProperties = {};
        switch (reveal) {
          case 'fade': inner = {opacity: q}; break;
          case 'blur': inner = {opacity: q, filter: `blur(${(1 - q) * 18}px)`, transform: `scale(${1.08 - 0.08 * q})`}; break;
          case 'scale': inner = {opacity: q, transform: `scale(${0.6 + 0.4 * p})`}; break;
          case 'drop': inner = {opacity: q, transform: `translateY(${-(1 - p) * size * 0.8}px)`}; break;
          default: inner = {opacity: Math.min(1, q * 1.4), transform: `translateY(${(1 - p) * size * 0.55}px)`};
        }
        if (reveal === 'mask') {
          return (
            <span key={k} style={{...base, overflow: 'hidden', verticalAlign: 'top', paddingBottom: size * 0.12, marginBottom: -size * 0.12}}>
              <span style={{display: 'inline-block', transform: `translateY(${(1 - p) * 110}%)`}}>{t}</span>
            </span>
          );
        }
        return <span key={k} style={{...base, ...inner}}>{t}</span>;
      })}
    </div>
  );
};
