import {Composition} from 'remotion';
import {Smoke} from './Smoke';
import profile from './profile.json';

export const Root = () => (
  <Composition id={profile.id} component={Smoke} width={profile.width}
    height={profile.height} fps={profile.fps} durationInFrames={profile.durationInFrames} />
);
