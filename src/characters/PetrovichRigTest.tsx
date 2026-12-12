import type {ReactNode} from 'react';
import {AbsoluteFill,useCurrentFrame} from 'remotion';
import {RigRenderer,RigLayerImage} from './RigRenderer';
import type {RigNode} from './rig-render-contract';
import rig from './rig-contract.json';
import manifest from './petrovich-manifest.json';
import {upperPoint,ANKLE,UPPER,LOWER,SCALE} from './petrovich-motion.mjs';
import {idlePose,idleUpperPoint} from './petrovich-idle.mjs';
import {sampleAction} from './motion-library.mjs';
import {sourceFrame} from './prototype-clock.mjs';
import {PetrovichGarment,PetrovichWorkwear,PetrovichBootDetail,PetrovichFarHip} from './PetrovichWorkwear';
import {PetrovichFace} from './PetrovichFace';
import {PetrovichHand} from './PetrovichHand';

type Bone=keyof typeof rig.boneParents;
type View='front'|'side';
const Figure=({view,frame}:{view:View;frame:number})=>{
 const walking=view==='side',motion=sampleAction('petrovich',view,walking?'walking':'standing-gesture',frame);
 const breath=idlePose(view,frame);
 const angles:Partial<Record<Bone,number>>=motion.angles;
 const renderContent=({bone,layer,children}:RigNode):ReactNode=>{
  const upper=bone.endsWith('UpperArm')||bone.endsWith('Thigh');
  const lower=bone.endsWith('Forearm')||bone.endsWith('Shin');
  const arm=bone.endsWith('UpperArm');
  const left=bone.startsWith('left'),far=view==='side'&&left;
  const child=(bone.replace(arm?'UpperArm':'Thigh',arm?'Forearm':'Shin')) as Bone;
  const distal=(child.replace(arm?'Forearm':'Shin',arm?'Hand':'Foot')) as Bone;
  const childLayer=upper?children.find(n=>n.bone===child)?.layer:undefined;
  const distalLayer=upper?children.find(n=>n.bone===child)?.children.find(n=>n.bone===distal)?.layer:undefined;
  if(upper&&(!childLayer||!distalLayer))throw new Error('Missing garment joint '+bone);
  const lean=motion.lean;
  return <>
   {bone==='torso'?<PetrovichWorkwear view={view} rightAngle={angles.rightThigh??0} leftAngle={angles.leftThigh??0} lean={lean} breath={breath}/>:upper&&childLayer&&distalLayer?<PetrovichGarment kind={arm?'arm':'leg'} joint={childLayer.offset} distal={distalLayer.offset} bend={angles[child]??0} far={far} foot={arm?0:angles[distal]??0}/>:view==='front'&&bone.endsWith('Hand')?<PetrovichHand side={left?'left':'right'} frame={frame}/>:!lower?<RigLayerImage layer={layer}/>:null}
   {bone.endsWith('Foot')?<PetrovichBootDetail view={view} left={left} far={far}/>:null}
   {bone==='head'?<PetrovichFace view={view} frame={frame} pivot={layer.pivot}/>:null}
   {bone==='torso'&&walking?<PetrovichFarHip angle={angles.leftThigh??0}/>:null}
  </>;
 };
 return <div style={{position:'absolute',left:motion.x+motion.hipShift*SCALE,top:850+(walking?(UPPER+LOWER-ANKLE+motion.bob)*SCALE:motion.bob*SCALE),transform:`scale(${SCALE})`,transformOrigin:'0 0'}}><RigRenderer manifest={manifest} view={view} pose={motion} offsetFor={(bone,layer,tilt)=>tilt?(walking?upperPoint(layer.offset[0],layer.offset[1],motion.lean):idleUpperPoint(layer.offset[0],layer.offset[1],motion.lean,breath)):layer.offset} renderContent={renderContent}/></div>;
};
export const PetrovichRigTest=({frameStep=1}:{frameStep?:1|2} = {})=>{
 const frame=sourceFrame(useCurrentFrame(),frameStep),view:View=frame<90?'front':'side';
 return <AbsoluteFill style={{background:'linear-gradient(180deg,#c7d0cd 0%,#a7b6b5 76%,#8a9b9d 76%,#859698 100%)',color:'#292832',fontFamily:'sans-serif'}}>
  <div style={{position:'absolute',left:60,top:70,fontSize:34,fontWeight:700}}>INDUSTRIAL EMPIRE · RIG TEST</div>
  <div style={{position:'absolute',left:60,top:130,fontSize:68,fontWeight:800}}>Петрович</div>
  <div style={{position:'absolute',left:60,top:215,fontSize:30}}>58 лет · опытный токарь</div>
  <div style={{position:'absolute',left:(view==='side'?sampleAction('petrovich','side','walking',frame%90).x:540)-180,top:1450,width:360,height:38,background:'#344951',opacity:.22,borderRadius:'50%'}}/>
  <Figure view={view} frame={frame%90}/>
  <div style={{position:'absolute',left:60,right:60,bottom:72,padding:30,borderRadius:24,background:'#293742',color:'#f5e8d2',fontSize:30}}>{view==='front'?'Фронтальный · проверка жеста':'Профиль · размеренная походка'}<div style={{fontSize:24,marginTop:12}}>Технический риг 0.3.0 · демонстрационные виземы · {frame+1}/180</div></div>
 </AbsoluteFill>;
};
