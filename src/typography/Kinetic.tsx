import React from 'react';
import {useCurrentFrame} from 'remotion';
import {prog, sprg} from '../core/ease';
import {useStyle} from '../core/context';
import type {AlignedWord} from '../audio/types';

/**
 * Anlatıma kilitli kinetik tipografi: her kelime, seslendirildiği karede belirir.
 * `words` hizalama çıktısından gelir (startFrame bu sahnenin başına göre).
 * Aktif kelime vurgulanır; geçmiş kelimeler sönükleşir (focus-follow).
 */
export const KineticWords: React.FC<{words: AlignedWord[]; size?: number; maxWidth?: number; align?: 'left' | 'center'; emphasize?: string[]; dimPast?: boolean; font?: 'display' | 'body' | 'mono'; weight?: number}> = ({words, size = 84, maxWidth = 1500, align = 'center', emphasize = [], dimPast = true, font = 'display', weight = 700}) => {
  const frame = useCurrentFrame();
  const st = useStyle();
  const em = new Set(emphasize.map((e) => e.toLocaleLowerCase('tr')));
  return (
    <div style={{display: 'flex', flexWrap: 'wrap', gap: `${size * 0.1}px ${size * 0.28}px`, justifyContent: align === 'center' ? 'center' : 'flex-start', maxWidth, fontFamily: st.fonts[font], fontSize: size, fontWeight: weight, lineHeight: 1.1}}>
      {words.map((w, i) => {
        const inP = sprg(frame, 30, w.startFrame - 2, 'snappy', 14);
        const active = frame >= w.startFrame && frame <= w.endFrame + 4;
        const past = frame > w.endFrame + 4;
        const isEm = em.has(w.w.replace(/[.,!?:;"”’']/g, '').toLocaleLowerCase('tr'));
        const glow = active ? prog(frame, w.startFrame, 6, 'snap') : 0;
        return (
          <span key={i} style={{display: 'inline-block', opacity: frame < w.startFrame - 2 ? 0 : dimPast && past ? 0.45 : 1, transform: `translateY(${(1 - inP) * 28}px) scale(${1 + (isEm && active ? 0.12 * glow : 0)})`, color: isEm ? st.palette.accent : active ? st.palette.fg : st.palette.fg, textShadow: active ? `0 0 ${24 * glow}px ${st.palette.accent}66` : 'none'}}>{w.w}</span>
        );
      })}
    </div>
  );
};
