import {useId} from 'react';
import {facePose,eyeGeometry,mouthGeometry} from './petrovich-face.mjs';
type View='front'|'side';
export const PetrovichFace=({view,frame,pivot}:{view:View;frame:number;pivot:number[]})=>{
 const id=useId(),p=facePose(view,frame),mouth=mouthGeometry(view,p),side=view==='side';
 const eyes=side?[224.5]:[136.5,223];
 return <svg viewBox="0 0 360 620" width={360} height={620} style={{position:'absolute',left:-pivot[0],top:-pivot[1],overflow:'visible',zIndex:1}} aria-hidden="true">
  <defs><clipPath id={id+'-mouth'}><path d={mouth.path}/></clipPath></defs>
  <g stroke="#292832" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
   {eyes.map((x,i)=>{
    const g=eyeGeometry(x,view,p),clip=id+'-eye-'+i,raise=side?0:(i===1?7:-1.5)*p.sarcasm,y=side?103:104;
    return <g key={x}>
     <defs><clipPath id={clip}><path d={g.path}/></clipPath></defs>
     <path d={`M${x-17} ${y-raise} Q${x} ${y-9-raise} ${x+17} ${y-1-raise}`} fill="none" stroke="#595e59" strokeWidth={7}/>
     <path d={g.path} fill="#f2e7d2" stroke="none"/>
     <ellipse cx={x+(side?3.5:2)+p.gazeX} cy={(side?120:121)+p.gazeY} rx={4.8} ry={6} fill="#292832" stroke="none" clipPath={`url(#${clip})`}/>
     <path d={g.path} fill="none"/>
    </g>;
   })}
   <path d={mouth.path} fill="#744b44" fillOpacity={p.mouth.fill} strokeWidth={3.1}/>
   <path d={`M${mouth.x-mouth.w+2} ${mouth.y-2} H${mouth.x+mouth.w-2}`} stroke="#f2e7d2" strokeWidth={4} opacity={p.mouth.teeth} clipPath={`url(#${id}-mouth)`}/>
  </g>
 </svg>;
};
