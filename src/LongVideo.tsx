import {AbsoluteFill} from 'remotion';

export const LongVideo: React.FC<{vid: string; text: string}> = ({vid, text}) => (
  <AbsoluteFill style={{background: '#101828', color: 'white', justifyContent: 'center', alignItems: 'center', fontSize: 96, fontFamily: 'sans-serif'}}>
    {vid} – {text}
  </AbsoluteFill>
);
