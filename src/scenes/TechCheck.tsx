import React from 'react';
import {AbsoluteFill} from 'remotion';
import {StyleProvider, Fill} from '../core/context';
import {Background} from '../graphics/Backgrounds';
import {ThreeStage, Coins3D, FloatingShapes3D} from '../three/Three';
import {PixiLayer, pixiBurst} from '../pixi/PixiLayer';
import {LottieClip} from '../vector/Lottie';
import {SplitText} from '../typography/SplitText';

/** Kendi kendine test: 3D (three), 2D WebGL (pixi), Lottie ve tipografi aynı karede. */
export const TechCheck: React.FC = () => (
  <StyleProvider style="premium">
    <Fill>
      <Background />
      <ThreeStage camZ={13}><FloatingShapes3D count={7} /><Coins3D count={8} /></ThreeStage>
      <PixiLayer draw={pixiBurst(0xb794ff, 50)} />
      <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'flex-start', padding: 60}}><div style={{width: 300, height: 300}}><LottieClip name="bounce" width={300} height={300} /></div></AbsoluteFill>
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}><SplitText text="Tech Check ğüşiöç" mode="chars" reveal="blur" size={120} weight={800} align="center" /></AbsoluteFill>
    </Fill>
  </StyleProvider>
);
