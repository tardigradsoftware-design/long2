import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import type {Scene, SceneKind} from '../plan/schema';
import type {AlignedWord} from '../audio/types';
import {PortraitCtx, useStyle} from '../core/context';
import {prog, sprg} from '../core/ease';
import {Background, ParticleField} from '../graphics/Backgrounds';
import {Rings, WaveLines, Blob} from '../graphics/Vector';
import {LightRays, GlitchBurst} from '../fx/Fx';
import {Camera} from '../camera/Camera';
import {CinematicTitle, EditorialHeadline, Label, TextMask} from '../typography/Titles';
import {KineticWords} from '../typography/Kinetic';
import {SplitText} from '../typography/SplitText';
import {BarChart, Comparison, DataCard, DonutChart, ProcessFlow, ProgressBar, StatCounter, Timeline} from '../infographics/Info';
import {Icon} from '../vector/Icon';
import {AlertTriangle, BrowserMockup, CoinStack, DocumentStack, Hourglass, Magnifier, PhoneMockup, ShieldCheck} from '../vector/Illustrations';

/** Her sahne bileşeni aynı sözleşmeyi alır. Kareler sahne başına göre yereldir. */
export interface SceneCtx {scene: Scene; words: AlignedWord[]; duration: number; text: string}
type SC = React.FC<SceneCtx>;
const P = (c: SceneCtx) => c.scene.props as Record<string, any>;
const center: React.CSSProperties = {justifyContent: 'center', alignItems: 'center'};
const Cam: React.FC<{c: SceneCtx; def?: any; amt?: number; children: React.ReactNode}> = ({c, def = 'push', amt = 0.06, children}) => (
  <Camera move={c.scene.camera?.move ?? def} amount={c.scene.camera?.amount ?? amt} duration={c.duration} handheld={c.scene.camera?.handheld ?? 0}>{children}</Camera>
);
type BgKind = 'gradient' | 'grid' | 'aurora' | 'paper' | 'dots' | 'solid' | undefined;
/** Sahnenin arka plan türü (sahne içi Bg ve dikey tam-kadraj arka plan aynı kaynağı kullanır). */
export const sceneBgKind = (s: Scene): BgKind => (s.kind === 'minimal' ? 'solid' : s.kind === 'editorial' ? s.background ?? 'paper' : s.background);
const Bg: React.FC<{c: SceneCtx; kind?: BgKind}> = ({c, kind}) => { const portrait = React.useContext(PortraitCtx); return portrait ? null : <Background kind={kind ?? c.scene.background} />; };

export const OpenScene: SC = (c) => {
  const p = P(c);
  return (<AbsoluteFill><Bg c={c} /><LightRays /><ParticleField count={50} /><Cam c={c} amt={0.1}><AbsoluteFill style={center}><CinematicTitle title={p.title ?? c.text.slice(0, 40)} kicker={p.kicker} size={p.size ?? 118} delay={6} /></AbsoluteFill></Cam></AbsoluteFill>);
};

export const KineticScene: SC = (c) => (
  <AbsoluteFill><Bg c={c} /><Cam c={c} def="drift" amt={0.04}><AbsoluteFill style={{...center, padding: '0 180px 120px'}}><KineticWords words={c.words} size={P(c).size ?? 88} emphasize={c.scene.emphasize} /></AbsoluteFill></Cam></AbsoluteFill>
);

export const ProcessScene: SC = (c) => {
  const p = P(c);
  const f = useCurrentFrame();
  const steps: any[] = p.steps ?? [];
  const at: number[] = p.stepFrames ?? steps.map((_, i) => 14 + (i * (c.duration - 40)) / Math.max(1, steps.length));
  const active = at.filter((a) => f >= a).length - 1;
  const st = useStyle();
  return (
    <AbsoluteFill><Bg c={c} /><Cam c={c} amt={0.03}>
      <AbsoluteFill style={{...center, flexDirection: 'column', gap: 54, paddingBottom: 110}}>
        {p.title && <SplitText text={p.title} mode="words" reveal="mask" size={64} align="center" />}
        <ProcessFlow steps={steps.map((s) => ({...s, icon: s.icon ? <Icon name={s.icon} size={52} color={st.palette.accent2} animate={false} /> : undefined}))} delay={10} gap={Math.max(8, Math.floor(((at[1] ?? 40) - (at[0] ?? 0)) * 0.6))} active={active < 0 ? undefined : active} cardW={steps.length > 3 ? 360 : 440} cardH={290} />
      </AbsoluteFill>
    </Cam></AbsoluteFill>
  );
};

export const DataScene: SC = (c) => {
  const p = P(c);
  const st = useStyle();
  const v = p.variant ?? 'counter';
  return (
    <AbsoluteFill><Bg c={c} /><Cam c={c} amt={0.03}>
      <AbsoluteFill style={{...center, flexDirection: 'column', gap: 36, paddingBottom: 110}}>
        {p.title && <SplitText text={p.title} mode="words" reveal="fade" size={54} weight={600} font="body" color={st.palette.muted} align="center" />}
        {v === 'counter' && <StatCounter value={p.value} prefix={p.prefix} suffix={p.suffix} decimals={p.decimals ?? 0} label={p.label} size={p.size ?? 200} delay={8} />}
        {v === 'bars' && <BarChart data={p.data} unit={p.unit} horizontal={p.horizontal} />}
        {v === 'donut' && <DonutChart data={p.data} centerValue={p.centerValue} centerLabel={p.centerLabel} />}
        {v === 'progress' && <div style={{display: 'flex', flexDirection: 'column', gap: 34}}>{(p.items as any[]).map((it, i) => <ProgressBar key={i} value={it.value} label={it.label} delay={6 + i * 8} />)}</div>}
        {v === 'cards' && <div style={{display: 'flex', gap: 40}}>{(p.items as any[]).map((it, i) => <DataCard key={i} {...it} delay={6 + i * 8} />)}</div>}
      </AbsoluteFill>
    </Cam></AbsoluteFill>
  );
};

export const ComparisonScene: SC = (c) => {
  const p = P(c);
  const st = useStyle();
  return (<AbsoluteFill><Bg c={c} /><Cam c={c} amt={0.03}><AbsoluteFill style={{...center, flexDirection: 'column', gap: 40, paddingBottom: 110}}>{p.title && <SplitText text={p.title} mode="words" reveal="mask" size={60} align="center" color={st.palette.fg} />}<Comparison left={p.left} right={p.right} delay={8} /></AbsoluteFill></Cam></AbsoluteFill>);
};

export const TimelineScene: SC = (c) => {
  const p = P(c);
  return (<AbsoluteFill><Bg c={c} /><Cam c={c} def="panRight" amt={0.03}><AbsoluteFill style={{...center, flexDirection: 'column', gap: 30, paddingBottom: 90}}>{p.title && <SplitText text={p.title} mode="words" reveal="mask" size={60} align="center" />}<Timeline events={p.events} gap={Math.max(10, Math.floor((c.duration - 60) / Math.max(1, (p.events as any[]).length)))} /></AbsoluteFill></Cam></AbsoluteFill>);
};

export const MockupScene: SC = (c) => {
  const p = P(c);
  const st = useStyle();
  const f = useCurrentFrame();
  const callout = prog(f, p.calloutAt ?? 50, 16);
  return (
    <AbsoluteFill><Bg c={c} /><Cam c={c} def="push" amt={0.07} >
      <AbsoluteFill style={{...center, paddingBottom: 120}}>
        {p.device === 'phone' ? <PhoneMockup delay={4}><div style={{fontSize: 28, fontWeight: 800, marginBottom: 14}}>{p.title}</div>{(p.rows ?? []).map((r: any, i: number) => <div key={i} style={{padding: 16, borderRadius: 12, background: st.palette.bg2, marginBottom: 10, fontSize: 22, display: 'flex', justifyContent: 'space-between', opacity: prog(f, 20 + i * 8, 12)}}><span>{r.a}</span><span style={{color: st.palette.accent}}>{r.b}</span></div>)}</PhoneMockup>
          : <BrowserMockup url={p.url} query={p.query} rows={p.rows} title={p.title} delay={4} typeSpeed={Math.min(1.6, (c.duration * 0.3) / Math.max(1, (p.query ?? 'x').length))} width={p.width ?? 1320} height={p.height ?? 700} />}
      </AbsoluteFill>
      {p.callout && <AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'flex-end', padding: '90px 110px', opacity: callout, transform: `translateY(${(1 - callout) * -20}px)`}}><Label text={p.callout} size={32} /></AbsoluteFill>}
    </Cam></AbsoluteFill>
  );
};

export const ProblemScene: SC = (c) => {
  const p = P(c);
  const st = useStyle();
  const f = useCurrentFrame();
  return (
    <AbsoluteFill><Bg c={c} />
      <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 40%, ${st.palette.bad}33, transparent 65%)`}} />
      <Cam c={c} def="push" amt={0.08}><GlitchBurst at={p.glitchAt ?? 8} duration={8}>
        <AbsoluteFill style={{...center, flexDirection: 'column', gap: 40, paddingBottom: 110}}>
          {p.illustration === 'hourglass' ? <Hourglass size={300} delay={0} /> : <AlertTriangle size={280} delay={2} />}
          <SplitText text={p.title ?? c.text.slice(0, 50)} mode="words" reveal="drop" size={86} align="center" color={st.palette.fg} emphasize={c.scene.emphasize} emphasisColor={st.palette.bad} />
          {p.sub && <div style={{fontSize: 38, color: st.palette.muted, opacity: prog(f, 28, 16)}}>{p.sub}</div>}
        </AbsoluteFill>
      </GlitchBurst></Cam>
    </AbsoluteFill>
  );
};

export const SolutionScene: SC = (c) => {
  const p = P(c);
  const st = useStyle();
  const f = useCurrentFrame();
  return (
    <AbsoluteFill><Bg c={c} /><LightRays color={st.palette.good} opacity={0.18} />
      <Cam c={c} amt={0.05}><AbsoluteFill style={{...center, flexDirection: 'row', gap: 110, paddingBottom: 110}}>
        <ShieldCheck size={380} delay={2} />
        <div style={{display: 'flex', flexDirection: 'column', gap: 26, maxWidth: 900}}>
          <SplitText text={p.title ?? c.text.slice(0, 40)} mode="words" reveal="mask" size={78} />
          {(p.items ?? []).map((it: string, i: number) => <div key={i} style={{display: 'flex', gap: 18, alignItems: 'center', fontSize: 40, opacity: prog(f, 22 + i * 9, 14), transform: `translateX(${(1 - prog(f, 22 + i * 9, 14)) * 30}px)`}}><span style={{color: st.palette.good, fontWeight: 800}}>✓</span>{it}</div>)}
        </div>
      </AbsoluteFill></Cam>
    </AbsoluteFill>
  );
};

export const RevealScene: SC = (c) => {
  const p = P(c);
  const st = useStyle();
  return (
    <AbsoluteFill><Bg c={c} /><AbsoluteFill style={{...center, opacity: 0.5}}><Rings maxR={520} /></AbsoluteFill><LightRays />
      <Cam c={c} def="pull" amt={0.1}><AbsoluteFill style={{...center, flexDirection: 'column', gap: 30, paddingBottom: 110}}>
        {p.kicker && <Label text={p.kicker} delay={4} />}
        <TextMask text={p.title ?? ''} size={p.size ?? 170} delay={8} />
        {p.sub && <SplitText text={p.sub} mode="words" reveal="fade" size={44} weight={400} font="body" color={st.palette.muted} delay={26} align="center" />}
      </AbsoluteFill></Cam>
    </AbsoluteFill>
  );
};

const ILLU: Record<string, React.FC<any>> = {coins: CoinStack, document: DocumentStack, magnifier: Magnifier, hourglass: Hourglass, shield: ShieldCheck, alert: AlertTriangle};
export const IllustrationScene: SC = (c) => {
  const p = P(c);
  const st = useStyle();
  const I = ILLU[p.illustration ?? 'coins'];
  return (
    <AbsoluteFill><Bg c={c} /><AbsoluteFill style={{...center, opacity: 0.5}}><Blob size={900} color={st.palette.accent} wobble={0.18} opacity={0.12} /></AbsoluteFill><ParticleField count={30} />
      <Cam c={c} def="drift" amt={0.05}><AbsoluteFill style={{...center, flexDirection: 'row', gap: 100, paddingBottom: 110}}>
        <I size={p.size ?? 420} delay={2} />
        <div style={{maxWidth: 820}}><SplitText text={p.title ?? c.text.slice(0, 50)} mode="words" reveal="rise" size={74} delay={8} emphasize={c.scene.emphasize} />{p.sub && <SplitText text={p.sub} mode="words" reveal="fade" size={38} weight={400} font="body" color={st.palette.muted} delay={22} style={{marginTop: 20}} />}</div>
      </AbsoluteFill></Cam>
    </AbsoluteFill>
  );
};

export const EditorialScene: SC = (c) => {
  const p = P(c);
  return (<AbsoluteFill><Bg c={c} kind={c.scene.background ?? 'paper'} /><Cam c={c} def="drift" amt={0.03}><AbsoluteFill style={{...center, paddingBottom: 100}}><EditorialHeadline no={p.no} title={p.title ?? c.text.slice(0, 50)} deck={p.deck} delay={4} /></AbsoluteFill></Cam></AbsoluteFill>);
};

export const MinimalScene: SC = (c) => (
  <AbsoluteFill><Bg c={c} kind="solid" /><Cam c={c} def="push" amt={0.02}><AbsoluteFill style={{...center, padding: '0 260px 100px'}}><SplitText text={P(c).title ?? c.text} mode="words" reveal="fade" size={P(c).size ?? 82} weight={600} align="center" emphasize={c.scene.emphasize} stagger={3} /></AbsoluteFill></Cam></AbsoluteFill>
);

export const CtaScene: SC = (c) => {
  const p = P(c);
  const st = useStyle();
  const f = useCurrentFrame();
  const s = sprg(f, 30, 6, 'bouncy', 20);
  return (
    <AbsoluteFill><Bg c={c} /><LightRays opacity={0.2} /><ParticleField count={40} />
      <AbsoluteFill style={{...center, flexDirection: 'column', gap: 36, paddingBottom: 200}}>
        <SplitText text={p.title ?? 'Abone ol'} mode="words" reveal="rise" size={96} align="center" />
        <div style={{transform: `scale(${s})`, padding: '26px 70px', borderRadius: 999, background: st.palette.accent, color: st.palette.bg, fontWeight: 800, fontSize: 48, fontFamily: st.fonts.body, boxShadow: `0 0 60px ${st.palette.accent}88`}}>{p.button ?? 'ABONE OL'}</div>
      </AbsoluteFill>
      {/* YouTube bitiş ekranı güvenli alanları (iki öneri videosu + abone) */}
      {p.endScreen !== false && <AbsoluteFill style={{opacity: prog(f, 24, 20)}}>
        {[[110, 640], [1010, 640]].map(([x, y], i) => <div key={i} style={{position: 'absolute', left: x, top: y, width: 800, height: 380, border: `3px dashed ${st.palette.line}`, borderRadius: st.look.radius, opacity: 0.6}} />)}
      </AbsoluteFill>}
    </AbsoluteFill>
  );
};

export const SCENES: Record<SceneKind, SC> = {open: OpenScene, kinetic: KineticScene, process: ProcessScene, data: DataScene, comparison: ComparisonScene, timeline: TimelineScene, mockup: MockupScene, problem: ProblemScene, solution: SolutionScene, reveal: RevealScene, illustration: IllustrationScene, editorial: EditorialScene, minimal: MinimalScene, cta: CtaScene};
