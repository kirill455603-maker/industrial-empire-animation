import type {ReactNode} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {RigRenderer,RigLayerImage} from './RigRenderer';
import type {RigNode} from './rig-render-contract';
import rig from './rig-contract.json';
import manifest from './dima-manifest.json';
import {GROUND_Y} from './dima-motion.mjs';
import {sampleAction} from './motion-library.mjs';
import {sourceFrame,PROTOTYPE_CLOCK} from './prototype-clock.mjs';
import {ContinuousGarment} from './ContinuousGarment';
import {DimaPelvis,DimaJacket} from './DimaWorkwear';
import {DimaMorphHand} from './DimaMorphHand';
import {facePose,eyeGeometry,breathingPose,upperBodyPoint} from './dima-face.mjs';
import {useId} from 'react';
import {faceGeometry, sampleFaceReviewControls, type FaceControls} from './batch-face.mjs';

type Bone = keyof typeof rig.boneParents;
type View = 'front' | 'side';
const ink = '#292832';
export const DimaFace = ({view,frame,controls}: {view:View; frame:number; controls?:FaceControls}) => {
  const clipId=useId();
  const side=view==='side';
  const eyes=side?[143]:[75,135];
  const mouthX=side?149:105,mouthY=side?141:147;
  const authored=facePose(view,frame);
  const controlled=controls && faceGeometry(view,controls);
  const pose=controlled ? {
    eyeOpen: Math.min(1, controlled.eyeHeight / 9),
    surprise: Math.max(0, (controlled.eyeHeight - 9) / 4),
    gazeX: controlled.gaze,
    gazeY: 0,
    mouth: {
      halfWidth: controlled.mouth.width, cornerY: 0, upper: controlled.mouth.upper, lower: controlled.mouth.lower,
      fillOpacity: Number(controlled.mouth.upper !== controlled.mouth.lower), teethOpacity: controlled.mouth.teeth,
    },
  } : authored;
  const {surprise,mouth,gazeX,gazeY}=pose;
  const browY=80-(controlled ? controlled.browLift : 8*surprise),browControl=74-(controlled ? controlled.browLift : 13*surprise);
  const {halfWidth:w,cornerY,upper,lower,fillOpacity,teethOpacity}=mouth;
  const mx0=mouthX-w,mx1=mouthX+w,my=mouthY+cornerY;
  const outline=`M${mx0} ${my} Q${mouthX} ${mouthY+upper} ${mx1} ${my} Q${mouthX} ${mouthY+lower} ${mx0} ${my} Z`;
  return <svg viewBox="0 0 210 194" width={210} height={194} style={{position:'absolute',left:-105,top:-175,overflow:'visible'}} aria-hidden="true">
    <defs><clipPath id={clipId}><path d={outline}/></clipPath></defs>
    <g stroke={ink} strokeWidth={3} strokeLinecap="round" fill="none">
      {eyes.map(x=>{
        const eye=eyeGeometry(x,pose),eyeId=`${clipId}-eye-${x}`;
        const slope=(controlled?.browSlope ?? 0)*(x<105?1:-1);
        return <g key={x}>
          <defs><clipPath id={eyeId}><path d={eye.path}/></clipPath></defs>
          <path d={`M${x-12} ${browY-slope} Q${x} ${browControl} ${x+12} ${browY+slope}`}/>
          <path d={eye.path} fill="#fff5df" stroke="none"/>
          <ellipse cx={x+gazeX} cy={96+gazeY} rx={5} ry={6.5} fill={ink} stroke="none" clipPath={`url(#${eyeId})`}/>
          <path d={eye.path} strokeLinejoin="round"/>
          <ellipse cx={x} cy={121} rx={11} ry={5} fill="#d78c75" opacity={controlled?.blush ?? ".45"} stroke="none"/>
        </g>;
      })}
      <path d={outline} fill="#713f44" fillOpacity={fillOpacity} strokeLinejoin="round"/>
      <path d={`M${mx0+2} ${mouthY-2} H${mx1-2}`} stroke="#fff5df" strokeWidth={4} opacity={teethOpacity} clipPath={`url(#${clipId})`}/>
    </g>
  </svg>;
};

const ArticulatedDima = ({view, local, faceReview}: {view:View; local:number; faceReview:boolean}) => {
  const walking = view === 'side';
  const motion=sampleAction('dima',view,walking?'walking':'standing-gesture',local);
  const breath=breathingPose(view,local);
  const angles:Partial<Record<Bone,number>>=motion.angles;
  const renderContent = ({bone,layer}:RigNode):ReactNode => {
    const isArm=bone.endsWith('UpperArm'),isLeg=bone.endsWith('Thigh');
    const lower=bone.endsWith('Forearm')||bone.endsWith('Shin');
    const child=(isArm?bone.replace('UpperArm','Forearm'):bone.replace('Thigh','Shin')) as Bone;
    return <>
      {bone==='torso'?<DimaPelvis view={view} angle={angles.rightThigh??0} leftAngle={angles.leftThigh??0}/>:null}
      {bone==='torso'?<DimaJacket view={view} lean={motion.lean} breath={breath}/>:isArm||isLeg?<ContinuousGarment kind={isArm?'arm':'leg'} bend={angles[child]??0} far={walking&&bone.startsWith('left')}/>:(bone==='leftHand'||bone==='rightHand')?<DimaMorphHand frame={local} view={view} bone={bone}/>:!lower?<RigLayerImage layer={layer}/>:null}
      {bone==='head' ? <DimaFace view={view} frame={local} controls={faceReview?sampleFaceReviewControls(local,rig.visemes,'neutral',PROTOTYPE_CLOCK.split):undefined}/> : null}
    </>;
  };
  return <div style={{position:'absolute',left:motion.x+motion.hipShift*1.95,top:(walking?855-(GROUND_Y-212)*1.95:870)+motion.bob*1.95,transform:'scale(1.95)',transformOrigin:'0 0'}}>
    <RigRenderer manifest={manifest} view={view} pose={motion} offsetFor={(bone,layer,tilt)=>{
      const inset=bone.endsWith('UpperArm')&&!walking?(bone.startsWith('left')?7:-7):0;
      const ox=layer.offset[0]+inset,oy=layer.offset[1];
      return tilt?upperBodyPoint(ox,oy,motion.lean,breath):[ox,oy];
    }} renderContent={renderContent}/>
  </div>;
};

export const DimaPrototype = ({frameStep=1,faceReview=false}:{frameStep?:1|2;faceReview?:boolean} = {}) => {
  const frame = sourceFrame(useCurrentFrame(),frameStep);
  const view:View = frame<90?'front':'side';
  const local=frame%90;
  return <AbsoluteFill style={{background:'linear-gradient(180deg,#c7d0cd 0%,#a7b6b5 76%,#8a9b9d 76%,#859698 100%)',fontFamily:'sans-serif',color:ink}}>
    <div style={{position:'absolute',left:62,top:70,fontSize:34,fontWeight:700,letterSpacing:2}}>INDUSTRIAL EMPIRE · RIG TEST</div>
    <div style={{position:'absolute',left:62,top:126,fontSize:68,fontWeight:800}}>Дима</div>
    <div style={{position:'absolute',left:62,top:207,fontSize:30}}>23 года · молодой рабочий</div>
    <div style={{position:'absolute',left:(view==='side'?sampleAction('dima','side','walking',local).x:540)-180,top:1490,width:360,height:38,background:'#344951',opacity:.22,borderRadius:'50%'}}/>
    <ArticulatedDima view={view} local={local} faceReview={faceReview}/>
    <div style={{position:'absolute',left:62,right:62,bottom:72,padding:'28px 34px',borderRadius:24,background:'#293742',color:'#f5e8d2'}}>
      <div style={{fontSize:35,fontWeight:700}}>{view==='front'?'Фронтальный · жест':'Боковой · перекат стопы'}</div>
      <div style={{fontSize:24,marginTop:10}}>Технический прототип · без озвучки · {frame+1}/180</div>
    </div>
  </AbsoluteFill>;
};
