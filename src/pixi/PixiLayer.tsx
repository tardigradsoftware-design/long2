import React, {useEffect, useRef} from 'react';
import {continueRender, delayRender, useCurrentFrame, useVideoConfig} from 'remotion';
import {Application, Container, Graphics} from 'pixi.js';
import {rand} from '../core/ease';

/**
 * PixiJS katmanı (WebGL). Pixi'nin kendi ticker'ı KAPALI; her Remotion karesinde `draw(app, frame)` çağrılıp
 * elle render edilir -> deterministik. `draw` içinde Graphics çizin.
 */
export const PixiLayer: React.FC<{draw: (g: Graphics, frame: number, w: number, h: number) => void; background?: number}> = ({draw, background}) => {
  const ref = useRef<HTMLDivElement>(null);
  const app = useRef<Application | null>(null);
  const gfx = useRef<Graphics | null>(null);
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const [handle] = React.useState(() => delayRender('pixi-init'));
  const [ready, setReady] = React.useState(false);
  useEffect(() => {
    let dead = false;
    const a = new Application();
    a.init({width, height, backgroundAlpha: background === undefined ? 0 : 1, background, antialias: true, autoStart: false, preference: 'webgl'}).then(() => {
      if (dead) return;
      a.ticker.stop();
      const root = new Container();
      const g = new Graphics();
      root.addChild(g);
      a.stage.addChild(root);
      ref.current?.appendChild(a.canvas);
      app.current = a; gfx.current = g;
      setReady(true);
      continueRender(handle);
    }).catch((e) => { console.error('pixi init', e); continueRender(handle); });
    return () => { dead = true; try { a.destroy(true); } catch { /* ignore */ } };
  }, []); // eslint-disable-line
  useEffect(() => {
    if (!ready || !app.current || !gfx.current) return;
    const h = delayRender('pixi-frame');
    gfx.current.clear();
    draw(gfx.current, frame, width, height);
    app.current.renderer.render(app.current.stage);
    continueRender(h);
  }, [ready, frame, width, height, draw]);
  return <div ref={ref} style={{position: 'absolute', inset: 0}} />;
};

/** Hazır: büyüyen/solan parçacık halkaları (örnek `draw`). */
export const pixiBurst = (color = 0xe8b04a, count = 60, seed = 4) => (g: Graphics, f: number, w: number, h: number) => {
  for (let i = 0; i < count; i++) {
    const a = rand(seed + i) * Math.PI * 2, sp = 2 + rand(seed + i * 3) * 6, life = (f * 0.02 + rand(seed + i * 5)) % 1;
    const r = life * sp * 80;
    g.circle(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r, 3 + (1 - life) * 6).fill({color, alpha: 1 - life});
  }
};
