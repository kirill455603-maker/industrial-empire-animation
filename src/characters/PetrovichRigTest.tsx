import type {ReactNode} from 'react';
import {AbsoluteFill,Img,staticFile,useCurrentFrame} from 'remotion';
import rig from './rig-contract.json';
import manifest from './petrovich-manifest.json';
import {walkPose,upperPoint,ANKLE,UPPER,LOWER,SCALE} from './petrovich-motion.mjs';
import {idlePose,idleUpperPoint} from './petrovich-idle.mjs';
import {PetrovichGarment,PetrovichWorkwear,PetrovichBootDetail,PetrovichFarHip} from './PetrovichWorkwear';
import {PetrovichFace} from './PetrovichFace';

type Bone=keyof typeof rig.boneParents;
type View='front'|'side';
const bones=Object.keys(rig.boneParents) as Bone[];
const ease=(t:number)=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
const pose=(view:View,f:number):Partial<Record<Bone,number>>=>{
 const lift=ease((f-8)/20)*(1-ease((f-62)/22));
 return view==='front'?{rightUpperArm:-22*lift,rightForearm:-34*lift,leftUpperArm:3*lift,head:-3*lift+Math.sin(f*Math.PI/45)}:{head:2*Math.sin(f*Math.PI/45),rightUpperArm:-5*lift,rightForearm:-9*lift};
};
const Figure=({view,frame}:{view:View;frame:number})=>{
 const walking=view==='side',walk=walking?walkPose(frame):null;
 const breath=idlePose(view,frame);
 const angles:Partial<Record<Bone,number>>=walk?walk.angles:pose(view,frame);
 const render=(bone:Bone):ReactNode=>{
  const layer=manifest.layers.find(l=>l.view===view&&l.bone===bone);
  if(!layer)throw new Error('Missing Petrovich layer '+view+'/'+bone);
  const upper=bone.endsWith('UpperArm')||bone.endsWith('Thigh');
  const lower=bone.endsWith('Forearm')||bone.endsWith('Shin');
  const arm=bone.endsWith('UpperArm');
  const left=bone.startsWith('left'),far=view==='side'&&left;
  const child=(bone.replace(arm?'UpperArm':'Thigh',arm?'Forearm':'Shin')) as Bone;
  const distal=(child.replace(arm?'Forearm':'Shin',arm?'Hand':'Foot')) as Bone;
  const childLayer=upper?manifest.layers.find(l=>l.view===view&&l.bone===child):undefined;
  const distalLayer=upper?manifest.layers.find(l=>l.view===view&&l.bone===distal):undefined;
  if(upper&&(!childLayer||!distalLayer))throw new Error('Missing garment joint '+bone);
  const lean=walk?.lean??0,tilt=bone==='neck'||arm;
  const [leftPos,topPos]=tilt?(walking?upperPoint(layer.offset[0],layer.offset[1],lean):idleUpperPoint(layer.offset[0],layer.offset[1],lean,breath)):layer.offset;
  return <div key={bone} style={{position:'absolute',left:leftPos,top:topPos,width:0,height:0,zIndex:layer.zIndex,transform:`rotate(${(angles[bone]??0)+(tilt?lean:0)}deg)`}}>
   {bone==='torso'?<PetrovichWorkwear view={view} rightAngle={angles.rightThigh??0} leftAngle={angles.leftThigh??0} lean={lean} breath={breath}/>:upper&&childLayer&&distalLayer?<PetrovichGarment kind={arm?'arm':'leg'} joint={childLayer.offset} distal={distalLayer.offset} bend={angles[child]??0} far={far} foot={arm?0:angles[distal]??0}/>:!lower?<Img src={staticFile(layer.path)} style={{position:'absolute',left:-layer.pivot[0],top:-layer.pivot[1],width:layer.width,height:layer.height,zIndex:0}}/>:null}
   {bone.endsWith('Foot')?<PetrovichBootDetail view={view} left={left} far={far}/>:null}
   {bone==='head'?<PetrovichFace view={view} frame={frame} pivot={layer.pivot}/>:null}
   {bone==='torso'&&walking?<PetrovichFarHip angle={angles.leftThigh??0}/>:null}
   {bones.filter(b=>rig.boneParents[b]===bone).map(render)}
  </div>;
 };
 return <div style={{position:'absolute',left:walk?.x??540,top:850+(walk?(UPPER+LOWER-ANKLE+walk.bob)*SCALE:0),transform:`scale(${SCALE})`,transformOrigin:'0 0'}}>{render('torso')}</div>;
};
export const PetrovichRigTest=()=>{
 const frame=useCurrentFrame(),view:View=frame<90?'front':'side';
 return <AbsoluteFill style={{background:'linear-gradient(180deg,#c7d0cd 0%,#a7b6b5 76%,#8a9b9d 76%,#859698 100%)',color:'#292832',fontFamily:'sans-serif'}}>
  <div style={{position:'absolute',left:60,top:70,fontSize:34,fontWeight:700}}>INDUSTRIAL EMPIRE · RIG TEST</div>
  <div style={{position:'absolute',left:60,top:130,fontSize:68,fontWeight:800}}>Петрович</div>
  <div style={{position:'absolute',left:60,top:215,fontSize:30}}>58 лет · опытный токарь</div>
  <div style={{position:'absolute',left:(view==='side'?walkPose(frame%90).x:540)-180,top:1450,width:360,height:38,background:'#344951',opacity:.22,borderRadius:'50%'}}/>
  <Figure view={view} frame={frame%90}/>
  <div style={{position:'absolute',left:60,right:60,bottom:72,padding:30,borderRadius:24,background:'#293742',color:'#f5e8d2',fontSize:30}}>{view==='front'?'Фронтальный · проверка жеста':'Профиль · размеренная походка'}<div style={{fontSize:24,marginTop:12}}>Технический риг 0.3.0 · демонстрационные виземы · {frame+1}/180</div></div>
 </AbsoluteFill>;
};
