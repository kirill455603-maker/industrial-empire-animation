import type {ReactNode} from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import rig from './rig-contract.json';
import manifest from './dima-manifest.json';
import {frontPose,sidePose} from './dima-motion.mjs';
import {ContinuousGarment} from './ContinuousGarment';
import {DimaPelvis,DimaJacket} from './DimaWorkwear';
import handAssets from './dima-hand-poses.json';
import {handPose} from './dima-hand-motion.mjs';

type Bone = keyof typeof rig.boneParents;
type View = 'front' | 'side';
const bones = Object.keys(rig.boneParents) as Bone[];
const ink = '#292832';
const visemes = ['rest','a','o','u','ie','mbp','fv','consonants'] as const;
type Viseme = typeof visemes[number];

const Face = ({view, blink, surprised, viseme}: {view:View; blink:boolean; surprised:boolean; viseme:Viseme}) => {
  const side = view === 'side';
  const eyes = side ? [143] : [75,135];
  const mouthX = side ? 149 : 105;
  const mouthY = side ? 141 : 147;
  const open = viseme !== 'rest' && viseme !== 'mbp';
  const gaze = surprised ? 0 : side ? 3 : 1.5;
  const rx = viseme === 'o' ? 8 : viseme === 'u' ? 5 : viseme === 'ie' ? 17 : 12;
  const ry = viseme === 'a' ? 13 : viseme === 'o' ? 10 : viseme === 'u' ? 7 : 4;
  return <svg viewBox="0 0 210 194" width={210} height={194} style={{position:'absolute',left:-105,top:-175,overflow:'visible'}} aria-hidden="true">
    <g stroke={ink} strokeWidth={3} strokeLinecap="round" fill="none">
      {eyes.map(x => <g key={x}>
        <path d={`M${x-12} ${surprised?72:80} Q${x} ${surprised?61:74} ${x+12} ${surprised?72:80}`}/>
        {blink ? <path d={`M${x-12} 96 Q${x} 102 ${x+12} 96`}/> : <>
          <ellipse cx={x} cy={95} rx={13} ry={surprised?14:10} fill="#fff5df"/>
          <ellipse cx={x+gaze} cy={96} rx={5} ry={6.5} fill={ink} stroke="none"/>
        </>}
        <ellipse cx={x} cy={121} rx={11} ry={5} fill="#d78c75" opacity=".45" stroke="none"/>
      </g>)}
      {open ? <g><ellipse cx={mouthX} cy={mouthY} rx={rx} ry={ry} fill="#713f44"/>
        {viseme === 'fv' || viseme === 'ie' ? <path d={`M${mouthX-rx+2} ${mouthY-2} h${2*rx-4}`} stroke="#fff5df" strokeWidth={4}/> : null}
      </g> : <path d={viseme === 'mbp' ? `M${mouthX-11} ${mouthY} h22` : `M${mouthX-12} ${mouthY-2} Q${mouthX} ${mouthY+6} ${mouthX+12} ${mouthY-2}`}/>}
    </g>
  </svg>;
};

const ArticulatedDima = ({view, local}: {view:View; local:number}) => {
  const walking = view === 'side';
  const motion=walking?sidePose(local):frontPose(local);
  const angles:Partial<Record<Bone,number>>=motion.angles;
  const viseme=walking?'rest':visemes[Math.min(visemes.length-1,Math.floor(local/90*visemes.length))];
  const renderBone = (bone:Bone):ReactNode => {
    const layer = manifest.layers.find(l=>l.view===view && l.bone===bone);
    if (!layer) throw new Error('Missing layer: '+view+'/'+bone);
    const hand=bone==='leftHand'||bone==='rightHand'?handAssets.entries.find(e=>e.view===view&&e.bone===bone&&e.pose===handPose(view,bone,local)):undefined;
    if((bone==='leftHand'||bone==='rightHand')&&!hand)throw new Error('Missing hand pose '+view+'/'+bone);
    const isArm=bone.endsWith('UpperArm'),isLeg=bone.endsWith('Thigh');
    const lower=bone.endsWith('Forearm')||bone.endsWith('Shin');
    const child=(isArm?bone.replace('UpperArm','Forearm'):bone.replace('Thigh','Shin')) as Bone;
    // Lean the upper body about the hip line without rotating the planted legs.
    const upper=bone==='neck'||isArm;
    const inset=isArm&&!walking?(bone.startsWith('left')?7:-7):0;
    const ox=layer.offset[0]+inset,oy=layer.offset[1];
    const rad=motion.bodyLean*Math.PI/180;
    const left=upper?ox*Math.cos(rad)-(oy-111)*Math.sin(rad):ox;
    const top=upper?111+ox*Math.sin(rad)+(oy-111)*Math.cos(rad):oy;
    const rotation=(angles[bone]??0)+(upper?motion.bodyLean:0);
    return <div key={bone} style={{position:'absolute',left,top,width:0,height:0,zIndex:layer.zIndex,transform:`rotate(${rotation}deg)`}}>
      {bone==='torso'?<DimaPelvis view={view} angle={angles.rightThigh??0}/>:null}
      {bone==='torso'?<DimaJacket view={view} lean={motion.bodyLean}/>:isArm||isLeg?<ContinuousGarment kind={isArm?'arm':'leg'} bend={angles[child]??0} far={walking&&bone.startsWith('left')}/>:!lower?<Img src={staticFile(hand?.path??layer.path)} style={{position:'absolute',left:-layer.pivot[0],top:-layer.pivot[1],width:layer.width,height:layer.height,zIndex:0,transform:bone==='torso'?`rotate(${motion.bodyLean}deg)`:undefined,transformOrigin:bone==='torso'?`${layer.pivot[0]}px ${layer.pivot[1]+111}px`:undefined}}/>:null}
      {bone==='head' ? <Face view={view} blink={(local>=18&&local<=21)||(local>=63&&local<=66)} surprised={!walking&&local>=30&&local<47} viseme={viseme}/> : null}
      {bones.filter(child=>rig.boneParents[child]===bone).map(renderBone)}
    </div>;
  };
  return <div style={{position:'absolute',left:motion.x,top:(walking?855:870)+motion.bob*1.95,transform:'scale(1.95)',transformOrigin:'0 0'}}>
    {renderBone('torso')}
  </div>;
};

export const DimaPrototype = () => {
  const frame = useCurrentFrame();
  const view:View = frame<90?'front':'side';
  const local=frame%90;
  return <AbsoluteFill style={{background:'linear-gradient(180deg,#c7d0cd 0%,#a7b6b5 76%,#8a9b9d 76%,#859698 100%)',fontFamily:'sans-serif',color:ink}}>
    <div style={{position:'absolute',left:62,top:70,fontSize:34,fontWeight:700,letterSpacing:2}}>INDUSTRIAL EMPIRE · RIG TEST</div>
    <div style={{position:'absolute',left:62,top:126,fontSize:68,fontWeight:800}}>Дима</div>
    <div style={{position:'absolute',left:62,top:207,fontSize:30}}>23 года · молодой рабочий</div>
    <div style={{position:'absolute',left:(view==='side'?sidePose(local).x:540)-180,top:1490,width:360,height:38,background:'#344951',opacity:.22,borderRadius:'50%'}}/>
    <ArticulatedDima view={view} local={local}/>
    <div style={{position:'absolute',left:62,right:62,bottom:72,padding:'28px 34px',borderRadius:24,background:'#293742',color:'#f5e8d2'}}>
      <div style={{fontSize:35,fontWeight:700}}>{view==='front'?'Фронтальный · жест':'Боковой · перекат стопы'}</div>
      <div style={{fontSize:24,marginTop:10}}>Технический прототип · без озвучки · {frame+1}/180</div>
    </div>
  </AbsoluteFill>;
};
