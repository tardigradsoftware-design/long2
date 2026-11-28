import {CalculateMetadataFunction, Composition} from 'remotion';
import {Video, VideoProps} from './Video';
import {PlanSchema} from './plan/schema';
import {showcaseAlignment, showcasePlan} from './fixtures/showcase';
import {GlyphTest} from './scenes/GlyphTest';
import {TechCheck} from './scenes/TechCheck';

export const FPS = 30;

/** Gerçek video: plan + hizalama inputProps ile gelir (scripts/render.ts). Süre = ses süresi (alignment.durationFrames). */
const calc: CalculateMetadataFunction<VideoProps> = async ({props}) => {
  const plan = PlanSchema.parse(props.plan);
  return {durationInFrames: props.alignment.durationFrames, fps: plan.format.fps, width: plan.format.width, height: plan.format.height, props: {...props, plan}};
};

export const Root: React.FC = () => (
  <>
    <Composition id="Video" component={Video} width={1920} height={1080} fps={FPS} durationInFrames={showcaseAlignment.durationFrames} defaultProps={{plan: showcasePlan, alignment: showcaseAlignment}} calculateMetadata={calc} />
    <Composition id="Showcase" component={Video} width={1920} height={1080} fps={FPS} durationInFrames={showcaseAlignment.durationFrames} defaultProps={{plan: showcasePlan, alignment: showcaseAlignment}} calculateMetadata={calc} />
    <Composition id="TechCheck" component={TechCheck} width={1920} height={1080} fps={FPS} durationInFrames={60} />
    <Composition id="GlyphTest" component={GlyphTest} width={1920} height={1080} fps={FPS} durationInFrames={1} />
  </>
);
