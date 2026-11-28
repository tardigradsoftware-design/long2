import {useLayoutEffect, useRef} from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import gsap from 'gsap';

/**
 * GSAP'i Remotion ile KARE-DETERMİNİSTİK kullanma: timeline duraklatılmış kurulur, her karede `seek(frame/fps)` ile konumlanır.
 * `build(tl, root)` içinde yalnızca `root` altındaki öğeleri (gsap.utils.selector) animate edin. Gerçek zamanlı ticker KULLANILMAZ.
 *   const ref = useGsap((tl, root) => { tl.from(root.querySelectorAll('.card'), {y: 80, opacity: 0, stagger: 0.1, duration: 0.6, ease: 'power3.out'}); });
 *   return <div ref={ref}>…</div>;
 */
export const useGsap = (build: (tl: gsap.core.Timeline, root: HTMLDivElement) => void, deps: unknown[] = []) => {
  const ref = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const t = gsap.timeline({paused: true});
      build(t, ref.current!);
      tl.current = t;
    }, ref);
    return () => ctx.revert();
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => { tl.current?.seek(frame / fps, false); }, [frame, fps]);
  return ref;
};
export {gsap};
