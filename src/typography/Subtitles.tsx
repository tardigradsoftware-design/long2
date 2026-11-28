import React from 'react';
import {useCurrentFrame} from 'remotion';
import {useStyle} from '../core/context';
import {prog} from '../core/ease';
import type {AlignedWord} from '../audio/types';

/** Karaoke tarzı altyazı: aktif kelime vurgulu, 2 satıra sığan pencereler. Mutlak karelerle çalışır. */
export const Subtitles: React.FC<{words?: AlignedWord[]; sentences?: {words: AlignedWord[]}[]; wordsPerPage?: number; bottom?: number; size?: number; highlight?: string; box?: boolean}> = ({words = [], sentences, wordsPerPage = 7, bottom = 70, size = 46, highlight, box = true}) => {
  const frame = useCurrentFrame();
  const st = useStyle();
  const pages: AlignedWord[][] = [];
  const groups = sentences ? sentences.map((x) => x.words) : [words];
  for (const g of groups) {
    const n = Math.max(1, Math.ceil(g.length / wordsPerPage));
    const per = Math.ceil(g.length / n); // sayfaları dengeli böl (tek kelimelik artık sayfa kalmasın)
    for (let i = 0; i < g.length; i += per) if (g.slice(i, i + per).length) pages.push(g.slice(i, i + per));
  }
  const page = pages.find((p, i) => frame >= p[0].startFrame - 3 && (i === pages.length - 1 || frame < pages[i + 1][0].startFrame - 3));
  if (!page) return null;
  const inP = prog(frame, page[0].startFrame - 3, 8, 'out');
  return (
    <div style={{position: 'absolute', left: 0, right: 0, bottom, display: 'flex', justifyContent: 'center', opacity: inP, transform: `translateY(${(1 - inP) * 14}px)`}}>
      <div style={{background: box ? `${st.palette.bg}cc` : 'transparent', padding: box ? '14px 28px' : 0, borderRadius: st.look.radius, fontFamily: st.fonts.body, fontWeight: 700, fontSize: size, display: 'flex', gap: size * 0.28, flexWrap: 'wrap', justifyContent: 'center', maxWidth: '78%', textShadow: box ? 'none' : '0 2px 12px #000a'}}>
        {page.map((w, i) => {
          const on = frame >= w.startFrame && frame <= w.endFrame;
          return <span key={i} style={{color: on ? highlight ?? st.palette.accent : st.palette.fg, opacity: frame >= w.startFrame ? 1 : 0.55, transform: on ? 'scale(1.06)' : 'none'}}>{w.w}</span>;
        })}
      </div>
    </div>
  );
};
