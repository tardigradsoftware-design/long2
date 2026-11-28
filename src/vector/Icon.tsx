import React from 'react';
import {icons, LucideProps} from 'lucide-react';
import {useCurrentFrame} from 'remotion';
import {sprg} from '../core/ease';
import {useStyle} from '../core/context';

/** Lucide ikonu (isimle) + yay animasyonlu giriş. Tek tip ikon yığını yerine kompozisyonlarda `Illustration` ile birlikte kullanın. */
export const Icon: React.FC<{name: keyof typeof icons; size?: number; color?: string; delay?: number; stroke?: number; animate?: boolean} & Omit<LucideProps, 'ref'>> = ({name, size = 96, color, delay = 0, stroke = 2, animate = true, ...rest}) => {
  const f = useCurrentFrame();
  const st = useStyle();
  const L = icons[name];
  const p = animate ? sprg(f, 30, delay, 'bouncy', 20) : 1;
  return <div style={{display: 'inline-block', transform: `scale(${p})`, opacity: Math.min(1, p * 1.5)}}><L size={size} color={color ?? st.palette.accent} strokeWidth={stroke} {...rest} /></div>;
};
