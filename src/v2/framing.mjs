import spec from './style-probe.json' with {type:'json'};
import {samplePerformance} from './performance.mjs';
import {armGeometry,BODY_WIDTH} from './arm-geometry.mjs';
import {SHOULDERS} from './shoulders.mjs';
import workshop from './workshop-layout.json' with {type:'json'};

export const SAFE_X=54;
const CENTER=220;
const BENCH_Y=workshop.assets.find(a=>a.id==='workbench').y;
const BODY_OVERLAP_Y=620;
const rot=(x,y,a)=>{const r=a*Math.PI/180;return [x*Math.cos(r)-y*Math.sin(r),x*Math.sin(r)+y*Math.cos(r)]};
function around(x,y,a,cx,cy){const [u,v]=rot(x-cx,y-cy,a);return [u+cx,v+cy]}
const corners=(x1,y1,x2,y2)=>[[x1,y1],[x1,y2],[x2,y1],[x2,y2]];
// Conservative authored SVG control-point envelopes including stroke.
// All points use the same transform order as Worker and Arm.
export function actorBounds(id,pose){
 if(!Object.hasOwn(BODY_WIDTH,id))throw new RangeError('Unknown actor');
 const points=[],width=BODY_WIDTH[id];
 const body=(x,y)=>{const [u,v]=around(x,y,pose.bodyTilt,225,650);points.push([u,v+pose.bob])};
 const torso=(x,y)=>body(223+(x-223)*width,y);
 for(const [x,y] of corners(80,325,368,685))torso(x,y);
 for(const [x,y] of corners(55,25,389,351))body(...around(x,y,pose.headTilt,220,320));
 for(const side of ['left','right']){
  const angle=pose[side==='left'?'leftArm':'rightArm'],g=armGeometry(side,angle,pose.gesture),s=SHOULDERS[side];
  const arm=(x,y)=>{const [u,v]=rot(x*s.mirror,y,angle);torso(s.x+u,s.y+v)};
  for(const p of [{x:0,y:0},g.elbow,g.wrist])for(const [x,y] of corners(p.x-35,p.y-35,p.x+35,p.y+35))arm(x,y);
  for(const [x,y] of corners(-36,-13,36,53)){const [u,v]=rot(x,y,g.bend);arm(g.wrist.x+u,g.wrist.y+v)}
 }
 return {minX:Math.min(...points.map(p=>p[0])),maxX:Math.max(...points.map(p=>p[0])),minY:Math.min(...points.map(p=>p[1])),maxY:Math.max(...points.map(p=>p[1]))};
}
const benchY=scale=>BENCH_Y-BODY_OVERLAP_Y*scale;
const placement=(actor,x,scale,y=benchY(scale))=>({actor,x,y,scale});
function compileShot(beat){
 const shot=samplePerformance(beat.start).shot;
 if(shot==='two'||shot==='reaction')return {shot,start:beat.start,end:beat.end};
 const actor=shot==='petrovich'?'petrovich':'dima';
 let extent=0;
 for(let f=beat.start;f<beat.end;f++){
  const p=actorBounds(actor,samplePerformance(f).actors[actor]);
  extent=Math.max(extent,CENTER-p.minX,p.maxX-CENTER);
 }
 // Fit the whole gesture envelope once per shot; no frame-to-frame zoom pumping.
 const scale=Math.min(1.48,(spec.width/2-SAFE_X)/extent);
 if(!Number.isFinite(scale)||scale<=0)throw new Error('Invalid camera fit');
 return {shot,start:beat.start,end:beat.end,actor,scale};
}
const shots=spec.beats.map(compileShot);
export function frameActors(frame){
 if(!Number.isInteger(frame)||frame<0||frame>=spec.duration)throw new RangeError('Invalid camera frame');
 const shot=shots.find(s=>frame>=s.start&&frame<s.end);
 if(shot.shot==='two')return [placement('dima',22,1.15),placement('petrovich',530,1.17)];
 if(shot.shot==='reaction'){
  const scale=1.72+(frame-shot.start)/(shot.end-shot.start)*.32;
  return [placement('dima',spec.width/2-CENTER*scale,scale,490)];
 }
 return [placement(shot.actor,spec.width/2-CENTER*shot.scale,shot.scale)];
}

// A single world camera for the reaction shot. UI and paper grain remain
// in screen coordinates. Existing frameActors describes screen placement.
export function sceneLayout(frame){
 const screen=frameActors(frame);
 const reaction=samplePerformance(frame).shot==='reaction';
 const scale=reaction?screen[0].scale/1.72:1;
 const camera={x:spec.width/2*(1-scale),y:490*(1-scale),scale};
 const actors=screen.map(a=>({actor:a.actor,x:(a.x-camera.x)/scale,y:(a.y-camera.y)/scale,scale:a.scale/scale}));
 return {camera,actors};
}
