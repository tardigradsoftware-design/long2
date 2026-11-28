import React from 'react';
import {useCurrentFrame} from 'remotion';
import {noise2D} from '@remotion/noise';
import {prog, sprg} from '../core/ease';
import {useStyle} from '../core/context';

/** Özgün SVG illüstrasyonlar (kod ile çizilmiş, lisans sorunu yok). Hepsi `delay` ile çizilerek girer. */
const useDraw = (delay: number, dur = 30) => {
  const f = useCurrentFrame();
  return prog(f, delay, dur, 'inOut');
};
const stroke = (t: number) => ({pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - t} as React.SVGProps<SVGPathElement>);

export const CoinStack: React.FC<{size?: number; delay?: number; count?: number}> = ({size = 360, delay = 0, count = 5}) => {
  const f = useCurrentFrame();
  const st = useStyle();
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" style={{overflow: 'visible'}}>
      {Array.from({length: count}, (_, i) => {
        const p = sprg(f, 30, delay + i * 5, 'bouncy', 20);
        const y = 150 - i * 20;
        return (
          <g key={i} transform={`translate(0 ${(1 - p) * -120})`} opacity={Math.min(1, p * 2)}>
            <ellipse cx={100} cy={y + 10} rx={64} ry={20} fill={st.palette.warn} opacity={0.85} />
            <rect x={36} y={y - 4} width={128} height={14} fill={st.palette.warn} />
            <ellipse cx={100} cy={y - 4} rx={64} ry={20} fill={st.palette.accent} />
            <ellipse cx={100} cy={y - 4} rx={46} ry={13} fill="none" stroke={st.palette.bg} strokeOpacity={0.35} strokeWidth={3} />
          </g>
        );
      })}
    </svg>
  );
};
export const ShieldCheck: React.FC<{size?: number; delay?: number; color?: string}> = ({size = 320, delay = 0, color}) => {
  const t = useDraw(delay), t2 = useDraw(delay + 24, 18);
  const st = useStyle();
  const c = color ?? st.palette.good;
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" style={{overflow: 'visible', filter: `drop-shadow(0 0 18px ${c}66)`}}>
      <path d="M100 18 L170 44 V100 C170 142 140 170 100 184 C60 170 30 142 30 100 V44 Z" fill={`${c}22`} stroke={c} strokeWidth={8} strokeLinejoin="round" {...stroke(t)} />
      <path d="M66 102 L92 128 L136 76" fill="none" stroke={c} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" {...stroke(t2)} />
    </svg>
  );
};
export const Magnifier: React.FC<{size?: number; delay?: number; roam?: boolean}> = ({size = 320, delay = 0, roam = true}) => {
  const f = useCurrentFrame();
  const st = useStyle();
  const t = useDraw(delay);
  const dx = roam ? noise2D('mx', f / 50, 0) * 26 : 0, dy = roam ? noise2D('my', f / 50, 2) * 18 : 0;
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" style={{overflow: 'visible', transform: `translate(${dx}px, ${dy}px)`}}>
      <circle cx={84} cy={84} r={52} fill={`${st.palette.accent2}1f`} stroke={st.palette.accent2} strokeWidth={10} {...(stroke(t) as any)} />
      <path d="M122 122 L172 172" stroke={st.palette.accent2} strokeWidth={16} strokeLinecap="round" {...stroke(t)} />
      <path d="M58 70 A30 30 0 0 1 80 52" fill="none" stroke={st.palette.fg} strokeOpacity={0.6} strokeWidth={6} strokeLinecap="round" />
    </svg>
  );
};
export const Hourglass: React.FC<{size?: number; delay?: number; period?: number}> = ({size = 320, delay = 0, period = 120}) => {
  const f = useCurrentFrame();
  const st = useStyle();
  const t = ((f - delay) % period) / period;
  const rot = t > 0.9 ? ((t - 0.9) / 0.1) * 180 : 0;
  const fall = Math.min(1, t / 0.9);
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" style={{overflow: 'visible', transform: `rotate(${rot}deg)`}}>
      <path d="M50 20 H150 M50 180 H150" stroke={st.palette.fg} strokeWidth={10} strokeLinecap="round" />
      <path d="M58 20 V50 C58 76 100 90 100 100 C100 110 58 124 58 150 V180 M142 20 V50 C142 76 100 90 100 100 C100 110 142 124 142 150 V180" fill="none" stroke={st.palette.fg} strokeWidth={6} />
      <path d={`M${64 + fall * 14} ${50 + fall * 18} H${136 - fall * 14} L100 92 Z`} fill={st.palette.warn} opacity={1 - fall * 0.8} />
      <path d={`M100 100 V${176 - fall * 40}`} stroke={st.palette.warn} strokeWidth={4} opacity={fall < 1 ? 1 : 0} />
      <path d={`M${100 - 38 * fall} 176 Q100 ${176 - 50 * fall} ${100 + 38 * fall} 176 Z`} fill={st.palette.warn} />
    </svg>
  );
};
export const DocumentStack: React.FC<{size?: number; delay?: number; label?: string}> = ({size = 340, delay = 0, label}) => {
  const f = useCurrentFrame();
  const st = useStyle();
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" style={{overflow: 'visible'}}>
      {[2, 1, 0].map((k) => {
        const p = sprg(f, 30, delay + (2 - k) * 6, 'smooth', 22);
        return (
          <g key={k} transform={`translate(${k * 12 - 12} ${k * -10 + (1 - p) * 60}) rotate(${(k - 1) * 4} 100 100)`} opacity={p}>
            <rect x={44} y={24} width={112} height={152} rx={10} fill={st.palette.surface} stroke={k === 0 ? st.palette.accent : st.palette.line} strokeWidth={4} />
            {k === 0 && [0, 1, 2, 3].map((r) => <rect key={r} x={60} y={52 + r * 26} width={r === 0 ? 56 : 80} height={9} rx={4} fill={r === 0 ? st.palette.accent : st.palette.line} />)}
          </g>
        );
      })}
      {label && <text x={100} y={196} textAnchor="middle" fontSize={16} fill={st.palette.muted} fontFamily={st.fonts.mono}>{label}</text>}
    </svg>
  );
};
export const AlertTriangle: React.FC<{size?: number; delay?: number}> = ({size = 300, delay = 0}) => {
  const f = useCurrentFrame();
  const st = useStyle();
  const t = useDraw(delay, 22);
  const pulse = 1 + 0.04 * Math.sin((f - delay) / 4);
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" style={{overflow: 'visible', transform: `scale(${pulse})`, filter: `drop-shadow(0 0 22px ${st.palette.bad}77)`}}>
      <path d="M100 24 L180 164 H20 Z" fill={`${st.palette.bad}22`} stroke={st.palette.bad} strokeWidth={9} strokeLinejoin="round" {...stroke(t)} />
      <path d="M100 74 V112" stroke={st.palette.bad} strokeWidth={13} strokeLinecap="round" {...stroke(t)} />
      <circle cx={100} cy={136} r={8} fill={st.palette.bad} opacity={t} />
    </svg>
  );
};

/**
 * Temsili tarayıcı penceresi (logo/amblem yok; köşede "Temsili ekran" etiketi).
 * `query` yazılır (typewriter), ardından `rows` sonuç satırları sırayla düşer.
 */
export const BrowserMockup: React.FC<{url?: string; query?: string; rows?: {a: string; b?: string; tag?: string}[]; width?: number; height?: number; delay?: number; typeSpeed?: number; title?: string}> = ({url = 'portal.ornek.gov', query, rows = [], width = 1280, height = 720, delay = 0, typeSpeed = 1.6, title}) => {
  const f = useCurrentFrame();
  const st = useStyle();
  const p = sprg(f, 30, delay, 'smooth', 26);
  const shown = query ? Math.min(query.length, Math.max(0, Math.floor((f - delay - 14) / typeSpeed))) : 0;
  const caret = Math.floor(f / 8) % 2 === 0;
  const rowsStart = delay + 14 + (query ? query.length * typeSpeed : 0) + 10;
  return (
    <div style={{width, height, borderRadius: 20, background: st.palette.surface, border: `1px solid ${st.palette.line}`, boxShadow: '0 40px 100px #0008', overflow: 'hidden', transform: `translateY(${(1 - p) * 80}px) scale(${0.94 + 0.06 * p})`, opacity: p, fontFamily: st.fonts.body, position: 'relative'}}>
      <div style={{height: 64, display: 'flex', alignItems: 'center', gap: 12, padding: '0 22px', background: st.palette.bg2, borderBottom: `1px solid ${st.palette.line}`}}>
        {['#ff5f57', '#febc2e', '#28c840'].map((c) => <div key={c} style={{width: 16, height: 16, borderRadius: '50%', background: c}} />)}
        <div style={{marginLeft: 20, flex: 1, height: 38, borderRadius: 19, background: st.palette.bg, color: st.palette.muted, display: 'flex', alignItems: 'center', padding: '0 20px', fontSize: 22, fontFamily: st.fonts.mono}}>🔒 {url}</div>
      </div>
      <div style={{padding: '30px 44px'}}>
        {title && <div style={{fontSize: 34, fontWeight: 800, marginBottom: 20}}>{title}</div>}
        {query !== undefined && (
          <div style={{height: 64, borderRadius: 14, border: `2px solid ${st.palette.accent}`, background: st.palette.bg, display: 'flex', alignItems: 'center', padding: '0 22px', fontSize: 30, boxShadow: `0 0 30px ${st.palette.accent}33`}}>
            <span style={{color: st.palette.accent2, marginRight: 14}}>⌕</span>
            <span>{query.slice(0, shown)}</span>{caret && shown < query.length + 1 && <span style={{width: 3, height: 34, background: st.palette.accent, marginLeft: 2}} />}
          </div>
        )}
        <div style={{marginTop: 26, display: 'flex', flexDirection: 'column', gap: 14}}>
          {rows.map((r, i) => {
            const q = prog(f, rowsStart + i * 9, 14);
            return (
              <div key={i} style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 24px', borderRadius: 12, background: st.palette.bg2, border: `1px solid ${st.palette.line}`, opacity: q, transform: `translateY(${(1 - q) * 24}px)`, fontSize: 28}}>
                <span>{r.a}</span><span style={{display: 'flex', gap: 16, alignItems: 'center'}}>{r.tag && <span style={{fontSize: 20, padding: '4px 12px', borderRadius: 8, background: `${st.palette.good}22`, color: st.palette.good}}>{r.tag}</span>}<span style={{fontFamily: st.fonts.mono, color: st.palette.accent}}>{r.b}</span></span>
              </div>
            );
          })}
        </div>
      </div>
      <div style={{position: 'absolute', right: 18, bottom: 12, fontSize: 18, color: st.palette.muted, fontFamily: st.fonts.mono, opacity: 0.8}}>Temsili ekran</div>
    </div>
  );
};

export const PhoneMockup: React.FC<{children?: React.ReactNode; width?: number; delay?: number}> = ({children, width = 420, delay = 0}) => {
  const f = useCurrentFrame();
  const st = useStyle();
  const p = sprg(f, 30, delay, 'smooth', 26);
  const h = width * 2.05;
  return (
    <div style={{width, height: h, borderRadius: width * 0.14, background: st.palette.bg, border: `10px solid ${st.palette.line}`, boxShadow: '0 40px 100px #0009', overflow: 'hidden', transform: `translateY(${(1 - p) * 80}px) rotate(${(1 - p) * 4}deg)`, opacity: p, position: 'relative', fontFamily: st.fonts.body}}>
      <div style={{position: 'absolute', top: 14, left: '50%', width: width * 0.3, height: 22, marginLeft: -width * 0.15, borderRadius: 12, background: st.palette.line}} />
      <div style={{padding: '60px 22px 22px'}}>{children}</div>
      <div style={{position: 'absolute', right: 12, bottom: 8, fontSize: 14, color: st.palette.muted, fontFamily: st.fonts.mono}}>Temsili ekran</div>
    </div>
  );
};
