import {Composition} from 'remotion';
import {LongVideo} from './LongVideo';
import {TechCheck} from './scenes/TechCheck';
import {GlyphTest} from './scenes/GlyphTest';

export const FPS = 30;
export const WIDTH = 1920; // yatay 16:9
export const HEIGHT = 1080;

export const Root: React.FC = () => (
  <>
  <Composition
    id="LongVideo"
    component={LongVideo}
    width={WIDTH}
    height={HEIGHT}
    fps={FPS}
    durationInFrames={FPS * 10}
    defaultProps={{vid: 'VID_001', text: 'Test'}}
  />
  <Composition id="GlyphTest" component={GlyphTest} width={WIDTH} height={HEIGHT} fps={FPS} durationInFrames={1} />
  <Composition id="TechCheck" component={TechCheck} width={WIDTH} height={HEIGHT} fps={FPS} durationInFrames={60} />
  </>
);
