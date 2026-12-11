import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {BatchFace} from './BatchFace';
import {DimaFace} from './DimaPrototype';
import {PetrovichFace} from './PetrovichFace';
import {RigLayerImage} from './RigRenderer';
import {reviewCast} from './character-review-cast';
import contract from './rig-contract.json';
import type {View} from './rig-render-contract';

const views: readonly View[] = ['front', 'side'];
export const FACE_SHEET_FRAMES = reviewCast.length * views.length;

export function CharacterFaceSheet() {
  const frame = useCurrentFrame();
  const {id, name, manifest} = reviewCast[Math.floor(frame / views.length)];
  const view = views[frame % views.length];
  const head = manifest.layers.find(layer => layer.bone === 'head' && layer.view === view);
  if (!head) throw new Error('Missing head layer for ' + id + ' ' + view);

  const cells = [
    ...contract.emotions.map(emotion => ({label: emotion, controls: {emotion}})),
    ...contract.visemes.map(viseme => ({label: viseme, controls: {viseme}})),
  ];
  return <AbsoluteFill style={{
    background: '#c7d0cd', color: '#292832', fontFamily: 'sans-serif', padding: 28,
  }}>
    <div style={{fontWeight: 800, fontSize: 34}}>{name} · {view === 'front' ? 'Фронт' : 'Профиль'} · Мимика и виземы</div>
    <div style={{display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginTop: 16}}>
      {cells.map(({label, controls}) => <div key={label} style={{
        height: 282, position: 'relative', overflow: 'hidden', background: '#e7e4d9', borderRadius: 16,
      }}>
        <div style={{position: 'absolute', top: 16, left: 18, fontWeight: 700, fontSize: 23}}>{label}</div>
        <div style={{position: 'absolute', left: '50%', top: 229, transform: 'scale(0.84)'}}>
          {id === 'dima' || id === 'petrovich'
            ? <><RigLayerImage layer={head}/>
                {id === 'dima' ? <DimaFace view={view} frame={0} controls={controls}/>
                  : <PetrovichFace view={view} frame={0} pivot={head.pivot} controls={controls}/>}
              </>
            : <BatchFace id={id} view={view} layer={head} controls={controls}/>}
        </div>
      </div>)}
    </div>
  </AbsoluteFill>;
}
