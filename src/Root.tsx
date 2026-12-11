import {Composition} from 'remotion';
import {Smoke} from './Smoke';
import profile from './profile.json';
import {DimaPrototype} from './characters/DimaPrototype';
import {DimaHandSheet} from './characters/DimaHandSheet';
import {PetrovichModelSheet} from './characters/PetrovichModelSheet';
import {PetrovichRigTest} from './characters/PetrovichRigTest';

export const Root = () => (
  <>
  <Composition id={profile.id} component={Smoke} width={profile.width}
    height={profile.height} fps={profile.fps} durationInFrames={profile.durationInFrames} />
  <Composition id="DimaPrototype" component={DimaPrototype} width={1080} height={1920} fps={30} durationInFrames={180}/>
  <Composition id="DimaHandSheet" component={DimaHandSheet} width={1080} height={1920} fps={30} durationInFrames={1}/>
  <Composition id="PetrovichModelSheet" component={PetrovichModelSheet} width={1080} height={1920} fps={30} durationInFrames={1}/>
  <Composition id="PetrovichRigTest" component={PetrovichRigTest} width={1080} height={1920} fps={30} durationInFrames={180}/>
  </>
);
