import {useId} from 'react';
import {faceGeometry, type FaceControls} from './batch-face.mjs';
import {facePose,eyeGeometry,mouthGeometry} from './petrovich-face.mjs';
type View='front'|'side';
export const PetrovichFace=({view,frame,pivot,controls}:{view:View;frame:number;pivot:number[];controls?:FaceControls})=>{
 const id=useId(),authored=facePose(view,frame),side=view==='side';
 const controlled=controls && faceGeometry(view,controls);
 const p=controlled ? {
  open: controlled.eyeHeight/9, sarcasm: 0, gazeX: controlled.gaze-(side?3:1), gazeY: 0,
  mouth:{w:controlled.mouth.width*1.35,upper:controlled.mouth.upper,lower:controlled.mouth.lower,
   fill:Number(controlled.mouth.upper!==controlled.mouth.lower),teeth:controlled.mouth.teeth},
 } : authored;
 const baseMouth=mouthGeometry(view,p);
 const {x,y}=baseMouth,w=p.mouth.w;
 const mouth=controlled?{x,y,w,path:`M${x-w} ${y} Q${x} ${y+p.mouth.upper} ${x+w} ${y} Q${x} ${y+p.mouth.lower} ${x-w} ${y} Z`}:baseMouth;
 const eyes=side?[224.5]:[136.5,223];
 return <svg viewBox="0 0 360 620" width={360} height={620} style={{position:'absolute',left:-pivot[0],top:-pivot[1],overflow:'visible',zIndex:1}} aria-hidden="true">
  <defs><clipPath id={id+'-mouth'}><path d={mouth.path}/></clipPath></defs>
  <g stroke="#292832" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
   {eyes.map((x,i)=>{
    const g=eyeGeometry(x,view,p),clip=id+'-eye-'+i,raise=side?0:(i===1?7:-1.5)*p.sarcasm,y=side?103:104;
    const lift=controlled?.browLift ?? raise,slope=(controlled?.browSlope ?? 0)*(i===0?1:-1);
    return <g key={x}>
     <defs><clipPath id={clip}><path d={g.path}/></clipPath></defs>
     <path d={`M${x-17} ${y-lift-slope} Q${x} ${y-9-lift} ${x+17} ${y-1-lift+slope}`} fill="none" stroke="#595e59" strokeWidth={7}/>
     <path d={g.path} fill="#f2e7d2" stroke="none"/>
     <ellipse cx={x+(side?3.5:2)+p.gazeX} cy={(side?120:121)+p.gazeY} rx={4.8} ry={6} fill="#292832" stroke="none" clipPath={`url(#${clip})`}/>
     <path d={g.path} fill="none"/>
     {controlled && <ellipse cx={x} cy={(side?120:121)+18} rx={10} ry={5} fill="#b7584d" stroke="none" opacity={controlled.blush}/>}
    </g>;
   })}
   <path d={mouth.path} fill="#744b44" fillOpacity={p.mouth.fill} strokeWidth={3.1}/>
   <path d={`M${mouth.x-mouth.w+2} ${mouth.y-2} H${mouth.x+mouth.w-2}`} stroke="#f2e7d2" strokeWidth={4} opacity={p.mouth.teeth} clipPath={`url(#${id}-mouth)`}/>
  </g>
 </svg>;
};
