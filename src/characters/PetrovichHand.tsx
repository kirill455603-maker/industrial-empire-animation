import {handPose,handGeometry} from './petrovich-hands.mjs';
export const PetrovichHand=({side,frame}:{side:'left'|'right';frame:number})=>{
 const g=handGeometry(handPose(side,frame));
 return <svg viewBox="-42 -12 84 80" width={84} height={80} style={{position:'absolute',left:-42,top:-12,overflow:'visible',zIndex:0}} aria-hidden="true">
  <g transform={side==='left'?'scale(-1 1)':undefined} strokeLinecap="round" strokeLinejoin="round">
   <path d={g.path} fill="#d6a185" stroke="#292832" strokeWidth={3.5}/>
   <path d={g.crease} fill="none" stroke="#9b6c58" strokeWidth={2.1}/>
  </g>
 </svg>;
};
