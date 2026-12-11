import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {batchEntries} from './CharacterBatchSheet';
import {listPoses, samplePose, type StandingPose} from './motion-library.mjs';
import {DimaFace} from './DimaPrototype';
import {PetrovichFace} from './PetrovichFace';
import {RigLayerImage, RigRenderer} from './RigRenderer';
import dima from './dima-manifest.json';
import petrovich from './petrovich-manifest.json';
import type {View} from './rig-render-contract';

const entries = [
  {name: 'Дима', manifest: dima},
  {name: 'Петрович', manifest: petrovich},
  ...batchEntries,
];

const labels: Record<StandingPose, string> = {
  standing: 'Стоит',
  'arms-crossed': 'Руки скрещены',
  'hands-on-hips': 'Руки на поясе',
  pointing: 'Указывает',
  shrugging: 'Пожимает плечами',
};

const views: readonly View[] = ['front', 'side'];
export const POSE_SHEET_FRAMES = entries.length;

export function CharacterPoseSheet() {
  const {name, manifest} = entries[useCurrentFrame()];
  return <AbsoluteFill style={{background: '#c7d0cd', color: '#292832', fontFamily: 'sans-serif', padding: 32}}>
    <div style={{fontWeight: 800, fontSize: 36}}>{name} · Контроль поз</div>
    <div style={{display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12, marginTop: 16}}>
      {listPoses().flatMap(pose => views.map(view =>
        <div key={pose + view} style={{height: 344, position: 'relative', overflow: 'hidden', background: '#e7e4d9', borderRadius: 16}}>
          <div style={{position: 'absolute', top: 16, left: 18, fontWeight: 700, fontSize: 24}}>
            {labels[pose]} · {view === 'front' ? 'Фронт' : 'Профиль'}
          </div>
          <div style={{position: 'absolute', top: 180, left: 228, transformOrigin: '0 0', transform: 'scale(0.46)'}}>
            <RigRenderer manifest={manifest} view={view} pose={samplePose(view, pose)} renderContent={({bone, layer}) => <>
              <RigLayerImage layer={layer}/>
              {bone === 'head' && manifest.characterId === 'dima' && <DimaFace view={view} frame={0}/>}
              {bone === 'head' && manifest.characterId === 'petrovich' && <PetrovichFace view={view} frame={0} pivot={layer.pivot}/>}
            </>}/>
          </div>
        </div>,
      ))}
    </div>
  </AbsoluteFill>;
}
