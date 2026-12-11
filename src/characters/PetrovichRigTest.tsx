import type {ReactNode} from 'react';
import {AbsoluteFill,Img,staticFile,useCurrentFrame} from 'remotion';
import rig from './rig-contract.json';
import manifest from './petrovich-manifest.json';

type Bone=keyof typeof rig.boneParents;
type View='front'|'side';
const bones=Object.keys(rig.boneParents) as Bone[];
const ease=(t:number)=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
const pose=(view:View,f:number):Partial<Record<Bone,number>>=>{
 const lift=ease((f-8)/20)*(1-ease((f-62)/22));
 return view==='front'?{rightUpperArm:-22*lift,rightForearm:-34*lift,leftUpperArm:3*lift,head:-3*lift+Math.sin(f*Math.PI/45)}:{head:2*Math.sin(f*Math.PI/45),rightUpperArm:-5*lift,rightForearm:-9*lift};
};
const Figure=({view,frame}:{view:View;frame:number})=>{
 const angles=pose(view,frame);
 const render=(bone:Bone):ReactNode=>{
  const layer=manifest.layers.find(l=>l.view===view&&l.bone===bone);
  if(!layer)throw new Error('Missing Petrovich layer '+view+'/'+bone);
  return <div key={bone} style={{position:'absolute',left:layer.offset[0],top:layer.offset[1],width:0,height:0,zIndex:layer.zIndex,transform:`rotate(${angles[bone]??0}deg)`}}>
   <Img src={staticFile(layer.path)} style={{position:'absolute',left:-layer.pivot[0],top:-layer.pivot[1],width:layer.width,height:layer.height,zIndex:0}}/>
   {bones.filter(b=>rig.boneParents[b]===bone).map(render)}
  </div>;
 };
 return <div style={{position:'absolute',left:540,top:850,transform:'scale(1.95)',transformOrigin:'0 0'}}>{render('torso')}</div>;
};
export const PetrovichRigTest=()=>{
 const frame=useCurrentFrame(),view:View=frame<90?'front':'side';
 return <AbsoluteFill style={{background:'linear-gradient(180deg,#c7d0cd 0%,#a7b6b5 76%,#8a9b9d 76%,#859698 100%)',color:'#292832',fontFamily:'sans-serif'}}>
  <div style={{position:'absolute',left:60,top:70,fontSize:34,fontWeight:700}}>INDUSTRIAL EMPIRE · RIG TEST</div>
  <div style={{position:'absolute',left:60,top:130,fontSize:68,fontWeight:800}}>Петрович</div>
  <div style={{position:'absolute',left:60,top:215,fontSize:30}}>58 лет · опытный токарь</div>
  <div style={{position:'absolute',left:360,top:1450,width:360,height:38,background:'#344951',opacity:.22,borderRadius:'50%'}}/>
  <Figure view={view} frame={frame%90}/>
  <div style={{position:'absolute',left:60,right:60,bottom:72,padding:30,borderRadius:24,background:'#293742',color:'#f5e8d2',fontSize:30}}>{view==='front'?'Фронтальный · проверка жеста':'Профиль · проверка привязок'}<div style={{fontSize:24,marginTop:12}}>Технический риг 0.1.0 · без походки и озвучки · {frame+1}/180</div></div>
 </AbsoluteFill>;
};
