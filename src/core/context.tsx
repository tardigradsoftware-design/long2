import React, {createContext, useContext, useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender} from 'remotion';
import {getStyle, Style, StyleName} from './design';
import {loadFonts} from '../theme/fonts';

const Ctx = createContext<Style>(getStyle('cinematic'));
/** Dikey çıktıda arka plan sahne kutusunun DIŞINDA tam kadraj çizilir; sahne içi Bg bu durumda kapanır. */
export const PortraitCtx = createContext(false);
export const useStyle = () => useContext(Ctx);

/** Fontlar yüklenene kadar render'ı bekletir; stili alt ağaca verir. */
export const StyleProvider: React.FC<{style: StyleName; children: React.ReactNode}> = ({style, children}) => {
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => { loadFonts().then(() => continueRender(h)).catch(() => continueRender(h)); }, [h]);
  return <Ctx.Provider value={getStyle(style)}>{children}</Ctx.Provider>;
};

export const Fill: React.FC<{children?: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => {
  const s = useStyle();
  return <AbsoluteFill style={{color: s.palette.fg, fontFamily: s.fonts.body, ...style}}>{children}</AbsoluteFill>;
};
