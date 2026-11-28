import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {scaleBand, scaleLinear} from 'd3-scale';
import {arc, pie} from 'd3-shape';
import {ease, prog, sprg} from '../core/ease';
import {useStyle} from '../core/context';

const fmt = (n: number, d = 0) => n.toLocaleString('tr-TR', {minimumFractionDigits: d, maximumFractionDigits: d});

/** Animasyonlu sayaç (tr-TR biçimi). */
export const StatCounter: React.FC<{value: number; from?: number; prefix?: string; suffix?: string; decimals?: number; delay?: number; duration?: number; size?: number; color?: string; label?: string}> = ({value, from = 0, prefix = '', suffix = '', decimals = 0, delay = 0, duration = 36, size = 150, color, label}) => {
  const f = useCurrentFrame();
  const st = useStyle();
  const v = interpolate(f, [delay, delay + duration], [from, value], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease.out});
  const a = prog(f, delay - 4, 12);
  return (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, opacity: a}}>
      <div style={{fontFamily: st.fonts.display, fontWeight: 800, fontSize: size, color: color ?? st.palette.accent, fontVariantNumeric: 'tabular-nums', lineHeight: 1}}>{prefix}{fmt(v, decimals)}{suffix}</div>
      {label && <div style={{fontFamily: st.fonts.body, fontSize: size * 0.22, color: st.palette.muted, textAlign: 'center', maxWidth: 700}}>{label}</div>}
    </div>
  );
};

export const ProgressBar: React.FC<{value: number; max?: number; width?: number; height?: number; delay?: number; label?: string; color?: string; showValue?: boolean}> = ({value, max = 100, width = 900, height = 28, delay = 0, label, color, showValue = true}) => {
  const f = useCurrentFrame();
  const st = useStyle();
  const t = prog(f, delay, 34, 'out');
  const c = color ?? st.palette.accent;
  return (
    <div style={{width, fontFamily: st.fonts.body}}>
      {(label || showValue) && <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 30, marginBottom: 10, color: st.palette.fg}}><span>{label}</span>{showValue && <span style={{fontFamily: st.fonts.mono, color: c}}>{fmt((value / max) * 100 * t)}%</span>}</div>}
      <div style={{height, borderRadius: height, background: st.palette.surface, border: `1px solid ${st.palette.line}`, overflow: 'hidden'}}>
        <div style={{height: '100%', width: `${(value / max) * 100 * t}%`, background: `linear-gradient(90deg, ${c}, ${st.palette.accent2})`, borderRadius: height, boxShadow: `0 0 24px ${c}88`}} />
      </div>
    </div>
  );
};

export const BarChart: React.FC<{data: {label: string; value: number; color?: string}[]; width?: number; height?: number; delay?: number; unit?: string; horizontal?: boolean}> = ({data, width = 1100, height = 560, delay = 0, unit = '', horizontal = false}) => {
  const f = useCurrentFrame();
  const st = useStyle();
  const max = Math.max(...data.map((d) => d.value));
  const band = scaleBand(data.map((d) => d.label), horizontal ? [0, height] : [0, width]).padding(0.28);
  const lin = scaleLinear([0, max], [0, horizontal ? width - 220 : height - 90]);
  return (
    <svg width={width} height={height} style={{overflow: 'visible', fontFamily: st.fonts.body}}>
      {data.map((d, i) => {
        const t = prog(f, delay + i * 5, 30, 'out');
        const len = lin(d.value) * t;
        const c = d.color ?? (i === data.length - 1 ? st.palette.accent : st.palette.accent2);
        if (horizontal) {
          const y = band(d.label)!;
          return (<g key={i}><text x={0} y={y + band.bandwidth() / 2 + 10} fill={st.palette.muted} fontSize={28}>{d.label}</text><rect x={200} y={y} width={len} height={band.bandwidth()} rx={st.look.radius / 2} fill={c} /><text x={210 + len} y={y + band.bandwidth() / 2 + 10} fill={st.palette.fg} fontSize={30} fontFamily={st.fonts.mono} opacity={t}>{fmt(d.value * t)}{unit}</text></g>);
        }
        const x = band(d.label)!;
        return (<g key={i}><rect x={x} y={height - 60 - len} width={band.bandwidth()} height={len} rx={st.look.radius / 2} fill={c} /><text x={x + band.bandwidth() / 2} y={height - 72 - len} textAnchor="middle" fill={st.palette.fg} fontSize={30} fontFamily={st.fonts.mono} opacity={t}>{fmt(d.value * t)}{unit}</text><text x={x + band.bandwidth() / 2} y={height - 18} textAnchor="middle" fill={st.palette.muted} fontSize={26}>{d.label}</text></g>);
      })}
      {!horizontal && <line x1={0} x2={width} y1={height - 58} y2={height - 58} stroke={st.palette.line} strokeWidth={2} />}
    </svg>
  );
};

export const DonutChart: React.FC<{data: {label: string; value: number; color?: string}[]; size?: number; delay?: number; centerLabel?: string; centerValue?: string}> = ({data, size = 520, delay = 0, centerLabel, centerValue}) => {
  const f = useCurrentFrame();
  const st = useStyle();
  const t = prog(f, delay, 40, 'inOut');
  const r = size / 2;
  const arcs = pie<{label: string; value: number}>().value((d) => d.value).sort(null).padAngle(0.02)(data);
  const gen = arc<any>().innerRadius(r * 0.62).outerRadius(r).cornerRadius(8);
  const colors = [st.palette.accent, st.palette.accent2, st.palette.good, st.palette.warn, st.palette.bad];
  return (
    <svg width={size} height={size} style={{overflow: 'visible'}}>
      <g transform={`translate(${r},${r})`}>
        {arcs.map((a, i) => (<path key={i} d={gen({...a, endAngle: a.startAngle + (a.endAngle - a.startAngle) * t}) || ''} fill={data[i].color ?? colors[i % colors.length]} />))}
        {centerValue && <text textAnchor="middle" y={10} fill={st.palette.fg} fontFamily={st.fonts.display} fontWeight={800} fontSize={r * 0.42} opacity={t}>{centerValue}</text>}
        {centerLabel && <text textAnchor="middle" y={r * 0.34} fill={st.palette.muted} fontFamily={st.fonts.body} fontSize={r * 0.14} opacity={t}>{centerLabel}</text>}
      </g>
    </svg>
  );
};

/** Zaman çizelgesi: yatay çizgi çizilir, olay düğümleri sırayla patlar. */
export const Timeline: React.FC<{events: {title: string; sub?: string}[]; width?: number; delay?: number; gap?: number}> = ({events, width = 1500, delay = 0, gap = 14}) => {
  const f = useCurrentFrame();
  const st = useStyle();
  const line = prog(f, delay, events.length * gap + 10, 'inOut');
  return (
    <div style={{position: 'relative', width, height: 360, fontFamily: st.fonts.body}}>
      <div style={{position: 'absolute', left: 0, top: 180, height: 6, width: width * line, background: `linear-gradient(90deg, ${st.palette.accent}, ${st.palette.accent2})`, borderRadius: 6}} />
      {events.map((e, i) => {
        const x = (i / (events.length - 1 || 1)) * (width - 40) + 20;
        const p = sprg(f, 30, delay + 8 + i * gap, 'snappy', 16);
        const up = i % 2 === 0;
        return (
          <div key={i} style={{position: 'absolute', left: x - 24, top: 160, width: 48, opacity: p}}>
            <div style={{width: 48, height: 48, borderRadius: '50%', background: st.palette.bg, border: `6px solid ${st.palette.accent}`, transform: `scale(${p})`, boxShadow: `0 0 24px ${st.palette.accent}77`}} />
            <div style={{position: 'absolute', left: -150 + 24, width: 300, textAlign: 'center', [up ? 'bottom' : 'top']: 72, transform: `translateY(${(1 - p) * (up ? 20 : -20)}px)`}}>
              <div style={{fontSize: 36, fontWeight: 800, color: st.palette.fg}}>{e.title}</div>
              {e.sub && <div style={{fontSize: 26, color: st.palette.muted, marginTop: 6}}>{e.sub}</div>}
            </div>
          </div>
        );
      })}
    </div>
  );
};

/** Süreç akışı: numaralı adım kartları + bağlayıcı oklar (soldan sağa). */
export const ProcessFlow: React.FC<{steps: {title: string; sub?: string; icon?: React.ReactNode}[]; delay?: number; gap?: number; cardW?: number; cardH?: number; active?: number}> = ({steps, delay = 0, gap = 16, cardW = 420, cardH = 300, active}) => {
  const f = useCurrentFrame();
  const st = useStyle();
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 34, fontFamily: st.fonts.body}}>
      {steps.map((s, i) => {
        const p = sprg(f, 30, delay + i * gap, 'snappy', 18);
        const isActive = active === undefined || active === i;
        const arrow = prog(f, delay + i * gap + 10, 14);
        return (
          <React.Fragment key={i}>
            <div style={{width: cardW, height: cardH, borderRadius: st.look.radius, background: st.palette.surface, border: `2px solid ${isActive ? st.palette.accent : st.palette.line}`, padding: 30, display: 'flex', flexDirection: 'column', gap: 14, transform: `translateY(${(1 - p) * 60}px) scale(${0.9 + 0.1 * p})`, opacity: p * (isActive ? 1 : 0.5), boxShadow: isActive ? `0 0 40px ${st.palette.accent}33` : 'none'}}>
              <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
                <div style={{width: 56, height: 56, borderRadius: '50%', background: st.palette.accent, color: st.palette.bg, fontWeight: 800, fontSize: 30, display: 'grid', placeItems: 'center', fontFamily: st.fonts.mono}}>{i + 1}</div>
                <div style={{color: st.palette.accent2}}>{s.icon}</div>
              </div>
              <div style={{fontSize: 40, fontWeight: 800, lineHeight: 1.1}}>{s.title}</div>
              {s.sub && <div style={{fontSize: 27, color: st.palette.muted, lineHeight: 1.25}}>{s.sub}</div>}
            </div>
            {i < steps.length - 1 && <svg width={64} height={40} style={{opacity: arrow}}><path d="M2 20 H50 M36 6 L52 20 L36 34" stroke={st.palette.accent} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={1} pathLength={1} strokeDashoffset={1 - arrow} /></svg>}
          </React.Fragment>
        );
      })}
    </div>
  );
};

/** Karşılaştırma: iki sütun; "yanlış" soluk/kırmızı, "doğru" parlak/yeşil. */
export const Comparison: React.FC<{left: {title: string; items: string[]}; right: {title: string; items: string[]}; delay?: number; width?: number}> = ({left, right, delay = 0, width = 1500}) => {
  const f = useCurrentFrame();
  const st = useStyle();
  const Col: React.FC<{side: 'l' | 'r'; data: {title: string; items: string[]}}> = ({side, data}) => {
    const c = side === 'l' ? st.palette.bad : st.palette.good;
    const base = delay + (side === 'r' ? 18 : 0);
    const p = sprg(f, 30, base, 'smooth', 24);
    return (
      <div style={{flex: 1, borderRadius: st.look.radius, border: `2px solid ${c}`, background: `${c}12`, padding: 36, transform: `translateX(${(1 - p) * (side === 'l' ? -80 : 80)}px)`, opacity: p}}>
        <div style={{fontSize: 44, fontWeight: 800, color: c, marginBottom: 22, fontFamily: st.fonts.display}}>{data.title}</div>
        {data.items.map((it, i) => {
          const q = prog(f, base + 14 + i * 8, 14);
          return (<div key={i} style={{display: 'flex', gap: 16, alignItems: 'center', fontSize: 34, marginBottom: 14, opacity: q, transform: `translateX(${(1 - q) * 24}px)`}}><span style={{color: c, fontWeight: 800}}>{side === 'l' ? '✕' : '✓'}</span><span>{it}</span></div>);
        })}
      </div>
    );
  };
  return (<div style={{display: 'flex', gap: 48, width, fontFamily: st.fonts.body}}><Col side="l" data={left} /><Col side="r" data={right} /></div>);
};

/** Önce/sonra: sürgülü ayırıcıyla iki içerik. */
export const BeforeAfter: React.FC<{before: React.ReactNode; after: React.ReactNode; width?: number; height?: number; at?: number; duration?: number}> = ({before, after, width = 1400, height = 720, at = 0, duration = 60}) => {
  const f = useCurrentFrame();
  const st = useStyle();
  const t = interpolate(f, [at, at + duration], [0.08, 0.92], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease.inOut});
  return (
    <div style={{position: 'relative', width, height, borderRadius: st.look.radius, overflow: 'hidden', border: `2px solid ${st.palette.line}`}}>
      <div style={{position: 'absolute', inset: 0}}>{after}</div>
      <div style={{position: 'absolute', inset: 0, clipPath: `inset(0 ${(1 - t) * 100}% 0 0)`}}>{before}</div>
      <div style={{position: 'absolute', top: 0, bottom: 0, left: `${t * 100}%`, width: 4, background: st.palette.fg, boxShadow: `0 0 20px ${st.palette.fg}`}} />
    </div>
  );
};

export const DataCard: React.FC<{title: string; value: string; sub?: string; delay?: number; trend?: 'up' | 'down'; width?: number}> = ({title, value, sub, delay = 0, trend, width = 420}) => {
  const f = useCurrentFrame();
  const st = useStyle();
  const p = sprg(f, 30, delay, 'snappy', 18);
  return (
    <div style={{width, padding: 32, borderRadius: st.look.radius, background: st.palette.surface, border: `1px solid ${st.palette.line}`, fontFamily: st.fonts.body, transform: `translateY(${(1 - p) * 50}px)`, opacity: p, boxShadow: '0 20px 60px #0006'}}>
      <div style={{fontSize: 26, color: st.palette.muted, marginBottom: 12}}>{title}</div>
      <div style={{fontSize: 76, fontWeight: 800, fontFamily: st.fonts.display, color: st.palette.fg, display: 'flex', alignItems: 'baseline', gap: 14}}>{value}{trend && <span style={{fontSize: 38, color: trend === 'up' ? st.palette.good : st.palette.bad}}>{trend === 'up' ? '▲' : '▼'}</span>}</div>
      {sub && <div style={{fontSize: 24, color: st.palette.muted, marginTop: 8}}>{sub}</div>}
    </div>
  );
};
