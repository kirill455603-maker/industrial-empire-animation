import {GESTURES} from './performance.mjs';

// Fixed-view, two-link arm with a continuous sleeve. No IK, no new rig.
const BENDS=Object.freeze({rest:0,explain:42,question:36,shrug:48});
export const BODY_WIDTH=Object.freeze({dima:1,petrovich:1.12});
const round=x=>Math.round(x*1000)/1000||0;
export function armGeometry(side,angle,gesture='rest'){
 if(!['left','right'].includes(side)||!Number.isFinite(angle)||!Object.hasOwn(BENDS,gesture))throw new RangeError('Invalid arm geometry');
 const max=GESTURES[gesture][side==='left'?0:1];
 if(Math.abs(angle)>Math.abs(max)+1e-8||angle*max<0)throw new RangeError('Angle outside authored gesture');
 const bend=max===0?0:round(BENDS[gesture]*Math.abs(angle/max));
 const elbow={x:-8,y:112},a=bend*Math.PI/180;
 const wrist={x:round(elbow.x-100*Math.sin(a)),y:round(elbow.y+100*Math.cos(a))};
 return {bend,elbow,wrist,path:'M0 0 L'+elbow.x+' '+elbow.y+' L'+wrist.x+' '+wrist.y};
}
