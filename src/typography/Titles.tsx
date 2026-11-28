import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {useStyle} from '../core/context';
import {ease, prog, sprg} from '../core/ease';
import {SplitText} from './SplitText';

/** Sinematik başlık: geniş harf aralığı, ince çizgi açılımı, ışık süpürmesi. */
export const CinematicTitle: React.FC<{title: string; kicker?: string; size?: number; delay?: number}> = ({title, kicker, size = 120, delay = 0}) => {
  const f = useCurrentFrame();
  const st = useStyle();
  const line = prog(f, delay, 26, 'inOut');
  const sweep = interpolate(f, [delay + 14, delay + 54], [-30, 130], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease.inOut});
  return (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28}}>
      {kicker && <div style={{fontFamily: st.fonts.mono, letterSpacing: 10, fontSize: 26, color: st.palette.accent, opacity: prog(f, delay, 16)}}>{kicker.toLocaleUpperCase('tr')}</div>}
      <div style={{position: 'relative'}}>
        <SplitText text={title} mode="chars" reveal="blur" size={size} weight={800} align="center" delay={delay + 6} letterSpacing={size * 0.04} stagger={1.4} />
        <div style={{position: 'absolute', inset: 0, background: `linear-gradient(100deg, transparent ${sweep - 14}%, ${st.palette.fg}55 ${sweep}%, transparent ${sweep + 14}%)`, mixBlendMode: 'overlay', pointerEvents: 'none'}} />
      </div>
      <div style={{height: 3, width: `${line * 420}px`, background: `linear-gradient(90deg, transparent, ${st.palette.accent}, transparent)`}} />
    </div>
  );
};

/** Editoryal manşet: dev numara/etiket + serif başlık + ince kural çizgileri. */
export const EditorialHeadline: React.FC<{no?: string; title: string; deck?: string; width?: number; delay?: number}> = ({no, title, deck, width = 1300, delay = 0}) => {
  const f = useCurrentFrame();
  const st = useStyle();
  const rule = prog(f, delay, 24, 'inOut');
  return (
    <div style={{width, display: 'flex', flexDirection: 'column', gap: 22}}>
      <div style={{height: 4, background: st.palette.fg, width: `${rule * 100}%`}} />
      <div style={{display: 'flex', alignItems: 'baseline', gap: 36}}>
        {no && <div style={{fontFamily: st.fonts.display, fontSize: 200, fontWeight: 800, color: st.palette.accent, lineHeight: 0.8, opacity: prog(f, delay + 4, 20)}}>{no}</div>}
        <SplitText text={title} mode="words" reveal="mask" size={96} weight={800} delay={delay + 8} lineHeight={1.02} />
      </div>
      {deck && <SplitText text={deck} mode="words" reveal="fade" size={36} weight={400} font="body" color={st.palette.muted} delay={delay + 20} stagger={1.2} />}
      <div style={{height: 1, background: st.palette.line, width: `${rule * 100}%`}} />
    </div>
  );
};

/** Dönen kelime: sabit önek + değişen sözcük (dikey kaydırma maskesi). */
export const RotatingText: React.FC<{prefix?: string; words: string[]; every?: number; size?: number; color?: string}> = ({prefix, words, every = 45, size = 80, color}) => {
  const f = useCurrentFrame();
  const st = useStyle();
  const i = Math.floor(f / every) % words.length;
  const t = (f % every) / every;
  const inP = prog(f % every, 0, 14, 'out');
  const outP = prog(f % every, every - 12, 12, 'in');
  const maxLen = Math.max(...words.map((w) => w.length));
  return (
    <div style={{display: 'flex', gap: size * 0.3, alignItems: 'baseline', fontSize: size, fontWeight: 800, fontFamily: st.fonts.display}}>
      {prefix && <span>{prefix}</span>}
      <span style={{display: 'inline-block', overflow: 'hidden', height: size * 1.25, minWidth: maxLen * size * 0.5, color: color ?? st.palette.accent}}>
        <span style={{display: 'block', transform: `translateY(${(1 - inP) * 100 - outP * 100}%)`, opacity: t > 0 ? 1 : 1}}>{words[i]}</span>
      </span>
    </div>
  );
};

/** Metin içinde degrade/doku maskesi (background-clip:text) — süpürme animasyonlu. */
export const TextMask: React.FC<{text: string; size?: number; delay?: number; colors?: string[]}> = ({text, size = 160, delay = 0, colors}) => {
  const f = useCurrentFrame();
  const st = useStyle();
  const c = colors ?? [st.palette.accent, st.palette.accent2, st.palette.accent];
  const shift = ((f - delay) * 2.2) % 200;
  const a = prog(f, delay, 18);
  return (
    <div style={{fontFamily: st.fonts.display, fontWeight: 800, fontSize: size, lineHeight: 1, opacity: a, backgroundImage: `linear-gradient(100deg, ${c.join(',')})`, backgroundSize: '200% 100%', backgroundPosition: `${shift}% 0`, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', WebkitTextFillColor: 'transparent'}}>{text}</div>
  );
};

/** Metin dönüşümü: iki ifade arasında karakter bazlı morph (blur-çapraz geçiş + kayma). */
export const TextMorph: React.FC<{from: string; to: string; at: number; duration?: number; size?: number; font?: 'display' | 'body' | 'mono'}> = ({from, to, at, duration = 24, size = 96, font = 'display'}) => {
  const f = useCurrentFrame();
  const st = useStyle();
  const n = Math.max(from.length, to.length);
  const cells = Array.from({length: n}, (_, i) => {
    const local = prog(f, at + i * 1.2, duration, 'inOut');
    const a = from[i] ?? ' ', b = to[i] ?? ' ';
    return (
      <span key={i} style={{position: 'relative', display: 'inline-block', width: '0.62em', textAlign: 'center'}}>
        <span style={{position: 'absolute', inset: 0, opacity: 1 - local, filter: `blur(${local * 10}px)`, transform: `translateY(${-local * 0.3}em)`}}>{a}</span>
        <span style={{opacity: local, filter: `blur(${(1 - local) * 10}px)`, transform: `translateY(${(1 - local) * 0.3}em)`, display: 'inline-block'}}>{b}</span>
      </span>
    );
  });
  return <div style={{fontFamily: st.fonts[font], fontSize: size, fontWeight: 700, whiteSpace: 'pre'}}>{cells}</div>;
};

/** Küçük animasyonlu etiket / hap. */
export const Label: React.FC<{text: string; delay?: number; color?: string; icon?: React.ReactNode; size?: number}> = ({text, delay = 0, color, icon, size = 28}) => {
  const f = useCurrentFrame();
  const st = useStyle();
  const p = sprg(f, 30, delay, 'snappy', 16);
  const c = color ?? st.palette.accent;
  return (
    <div style={{display: 'inline-flex', alignItems: 'center', gap: 12, padding: `${size * 0.4}px ${size * 0.8}px`, borderRadius: 999, background: `${c}22`, border: `2px solid ${c}`, color: c, fontFamily: st.fonts.mono, fontWeight: 700, fontSize: size, transform: `scale(${0.7 + 0.3 * p})`, opacity: p}}>{icon}{text}</div>
  );
};
