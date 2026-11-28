import React, {useEffect, useState} from 'react';
import {cancelRender, continueRender, delayRender, staticFile} from 'remotion';
import {Lottie, LottieAnimationData} from '@remotion/lottie';
import {RemotionRiveCanvas} from '@remotion/rive';

/** Lottie JSON (public/lottie/<name>.json). Lisansı assets/registry.json'a işleyin. */
export const LottieClip: React.FC<{name: string; width?: number; height?: number; loop?: boolean; playbackRate?: number}> = ({name, width, height, loop = true, playbackRate = 1}) => {
  const [data, setData] = useState<LottieAnimationData | null>(null);
  const [h] = useState(() => delayRender('lottie ' + name));
  useEffect(() => {
    fetch(staticFile(`lottie/${name}.json`)).then((r) => r.json()).then((j) => { setData(j); continueRender(h); }).catch((e) => cancelRender(e));
  }, [h, name]);
  if (!data) return null;
  return <Lottie animationData={data} loop={loop} playbackRate={playbackRate} style={{width, height}} />;
};

/** Rive (.riv, public/rive/<name>.riv). Not: bu repoda henüz .riv varlığı yok; sarmalayıcı hazır. */
export const RiveClip: React.FC<{name: string; artboard?: string; animation?: string}> = ({name, artboard, animation}) => (
  <RemotionRiveCanvas src={staticFile(`rive/${name}.riv`)} artboard={artboard} animation={animation} />
);
