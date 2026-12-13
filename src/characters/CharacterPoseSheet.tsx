import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {reviewCast} from './character-review-cast';
import {listBodyPoses, listPoses, sampleBodyPose, samplePose, type BodyPose, type StandingPose} from './motion-library.mjs';
import {HeadEquipment} from './HeadEquipment';
import {DimaFace} from './DimaPrototype';
import {PetrovichFace} from './PetrovichFace';
import {RigLayerImage, RigRenderer} from './RigRenderer';
import {getCharacterProfile} from './character-profiles.mjs';
import {buildRigTree} from './rig-render.mjs';
import rig from './rig-contract.json';
import type {RigNode} from './rig-render-contract';
import type {View} from './rig-render-contract';

const labels: Record<StandingPose | BodyPose, string> = {
  standing: 'Стоит',
  'arms-crossed': 'Руки скрещены',
  'hands-on-hips': 'Руки на поясе',
  pointing: 'Указывает',
  shrugging: 'Пожимает плечами',
  bending: 'Наклоняется',
  sitting: 'Сидит',
  'holding-tool': 'Держит инструмент',
  'machine-work': 'Руки у панели',
  phone: 'Говорит по телефону',
};

const views: readonly View[] = ['front', 'side'];
const scale = .46;
const origin = {x: 228, y: 180};

function locate(node: RigNode, bone: string): RigNode | undefined {
  if (node.bone === bone) return node;
  for (const child of node.children) {
    const found = locate(child, bone);
    if (found) return found;
  }
}

export const POSE_SHEET_FRAMES = reviewCast.length;

export function CharacterPoseSheet({body=false,phoneWeight=1}:{body?:boolean;phoneWeight?:number}={}) {
  const {name, manifest} = reviewCast[useCurrentFrame()];
  const names: readonly (StandingPose | BodyPose)[] = body
    ? listBodyPoses() : listPoses();
  return <AbsoluteFill style={{background: '#c7d0cd', color: '#292832', fontFamily: 'sans-serif', padding: 32}}>
    <div style={{fontWeight: 800, fontSize: 36}}>{name} · Контроль поз</div>
    <div style={{display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12, marginTop: 16}}>
      {names.flatMap(name => views.map(view => {
        const {pose,offsetFor,thighScale} = body
          ? sampleBodyPose(manifest, view, name as BodyPose, name === 'phone' ? phoneWeight : 1)
          : {pose:samplePose(view, name as StandingPose), offsetFor:undefined, thighScale:undefined};
        const tree = name === 'machine-work' || name === 'sitting'
          ? buildRigTree(rig, manifest, view, pose, offsetFor)
          : undefined;
        const hipY = tree && name === 'sitting'
          ? ((locate(tree, 'leftThigh')?.world.y ?? 0) + (locate(tree, 'rightThigh')?.world.y ?? 0)) / 2
          : 0;
        const seatY = origin.y + (pose.bob + hipY + 9) * scale;
        const contact = getCharacterProfile(manifest.characterId).parameters.gait.contact;
        const sole = contact.kind === 'contour' ? contact.groundOffset : contact.y;
        const floorY = tree && name === 'sitting'
          ? origin.y + (pose.bob + (locate(tree, 'rightFoot')?.world.y ?? 0) + sole) * scale
          : seatY;
        const hand = tree && name === 'machine-work' ? locate(tree, 'rightHand')?.world : undefined;
        const panel = hand && {
          x: origin.x + hand.x * scale - (view === 'front' ? 85 : 0),
          y: origin.y + (hand.y + 13) * scale,
          width: view === 'front' ? 98 : 40,
        };
        return <div key={name + view} style={{height: 344, position: 'relative', overflow: 'hidden', background: '#e7e4d9', borderRadius: 16}}>
          <div style={{position: 'absolute', top: 16, left: 18, fontWeight: 700, fontSize: 24}}>
            {labels[name]} · {view === 'front' ? 'Фронт' : 'Профиль'}
          </div>
          {name === 'sitting' && <div style={{
            position: 'absolute', top: seatY, left: view === 'side' ? 184 : 194, width: 68, height: 6,
            background: '#8b877d', borderRadius: 2,
          }}>
            <div style={{width: 4, height: floorY-seatY-5, background: '#8b877d', position: 'absolute', top: 5, left: 8}}/>
            <div style={{width: 4, height: floorY-seatY-5, background: '#8b877d', position: 'absolute', top: 5, right: 8}}/>
          </div>}
          {panel && <div style={{
            position: 'absolute', left: panel.x, top: panel.y, width: panel.width, height: 39,
            border: '2px solid #6f827e', borderRadius: 4, background: '#b5c3be',
          }}/>}
          <div style={{position: 'absolute', top: origin.y, left: origin.x, transformOrigin: '0 0', transform: `scale(${scale}) translate(${pose.x}px, ${pose.bob}px)`}}>
            <RigRenderer manifest={manifest} view={view} pose={pose} offsetFor={offsetFor} renderContent={({bone, layer}) => <>
              {(name === 'holding-tool' || name === 'phone') && bone === 'rightHand' && (
                <svg width="64" height="80" viewBox="-32 -25 64 80" style={{position:'absolute', left:-32, top:-25}}>
                  {name === 'phone'
                    ? <rect x={-10} y={5} width={21} height={50} rx={4} fill="#353b41" stroke="#20252a" strokeWidth={2}/>
                    : <path d="M-5 -19 H8 L14 -9 L8 -3 L3 -9 L0 -5 L5 3 V40 H-5 V2 L-10 -5 Z" fill="#a9aaa9" stroke="#3b4146" strokeWidth={2}/>}
                </svg>
              )}
              {bone.endsWith('Thigh') && thighScale !== undefined
                ? <div style={{position:'absolute', transformOrigin:'0 0', transform:`scaleY(${thighScale})`}}><RigLayerImage layer={layer}/></div>
                : <RigLayerImage layer={layer}/>}
              {bone === 'head' && manifest.characterId === 'dima' && <DimaFace view={view} frame={0}/>}
              {bone === 'head' && manifest.characterId === 'petrovich' && <PetrovichFace view={view} frame={0} pivot={layer.pivot}/>}
              {bone === 'head' && name === 'machine-work' && <HeadEquipment id={manifest.characterId} view={view} set="shop"/>}
            </>}/>
          </div>
        </div>;
      }))}
    </div>
  </AbsoluteFill>;
}
