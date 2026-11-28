import {AbsoluteFill, continueRender, delayRender} from 'remotion';
import {useEffect, useState} from 'react';
import {loadFonts} from '../theme/fonts';

export const GlyphTest: React.FC = () => {
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    loadFonts().then(() => continueRender(handle));
  }, [handle]);
  const t = 'ğĞşŞıİçÇöÖüÜ';
  return (
    <AbsoluteFill style={{background: '#fff', color: '#111', padding: 60, gap: 24, fontSize: 90}}>
      <div style={{fontFamily: 'Playfair Display', fontWeight: 700}}>{t}</div>
      <div style={{fontFamily: 'Inter', fontWeight: 600}}>{t}</div>
      <div style={{fontFamily: 'JetBrains Mono', fontWeight: 700}}>{t}</div>
    </AbsoluteFill>
  );
};
