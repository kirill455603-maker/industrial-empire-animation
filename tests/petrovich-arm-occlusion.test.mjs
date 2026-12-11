import test from 'node:test';
import assert from 'node:assert/strict';
import * as motion from '../src/characters/petrovich-motion.mjs';
import {readFileSync} from 'node:fs';
const manifest=JSON.parse(readFileSync(new URL('../src/characters/petrovich-manifest.json',import.meta.url),'utf8'));
const layer=bone=>manifest.layers.find(l=>l.view==='side'&&l.bone===bone);
const rot=([x,y],a)=>{const r=a*Math.PI/180;return [x*Math.cos(r)-y*Math.sin(r),x*Math.sin(r)+y*Math.cos(r)];};
const add=(a,b)=>a.map((v,i)=>v+b[i]);
const attachment=(bone,lean)=>{const l=layer(bone);return {point:motion.upperPoint(...l.offset,lean),depth:l.zIndex};};
// Convex hull of the real hand's Bezier controls, expanded by its stroke radius.
const controls=[[-17,0],[-24,8],[-24,22],[-22,46],[-18,55],[-12,48],[-7,61],[0,52],[7,60],[14,49],[22,51],[24,40],[26,19],[30,5],[17,0]];
const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
function hull(points){
 const sorted=[...points].sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
 const half=ps=>{const out=[];for(const p of ps){while(out.length>=2&&cross(out.at(-2),out.at(-1),p)<=0)out.pop();out.push(p);}return out.slice(0,-1);};
 return [...half(sorted),...half([...sorted].reverse())];
}
function section(poly,y){
 const xs=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length];if((a[1]<=y&&y<b[1])||(b[1]<=y&&y<a[1]))xs.push(a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]));}
 return xs.length?[Math.min(...xs),Math.max(...xs)]:null;
}
function thighSection(hip,angle,y){
 const knee=add(hip,rot([0,91],angle)),n=rot([29.5,0],angle);
 const rect=[add(hip,n),add(knee,n),add(knee,n.map(x=>-x)),add(hip,n.map(x=>-x))];
 const ranges=[section(rect,y)];for(const [x,cy] of [hip,knee]){const dy=y-cy;if(Math.abs(dy)<=29.5){const r=Math.sqrt(29.5**2-dy**2);ranges.push([x-r,x+r]);}}
 const valid=ranges.filter(Boolean);return valid.length?[Math.min(...valid.map(r=>r[0])),Math.max(...valid.map(r=>r[1]))]:null;
}
function handHull(p){
 const a=p.angles.leftUpperArm+p.lean,b=a+p.angles.leftForearm;
 const shoulder=attachment('leftUpperArm',p.lean).point;
 const wrist=add(add(shoulder,rot([0,51],a)),rot([0,52],b));
 // Circumscribed stroke polygon: contains the 1.75 px round SVG outline.
 const pts=controls.flatMap(c=>Array.from({length:16},(_,i)=>add(add(wrist,rot(c,b)),rot([1.75/Math.cos(Math.PI/16),0],i*22.5))));
 return hull(pts);
}
test('far arm is behind both thighs, near arm stays unchanged',()=>{
 for(let f=0;f<60;f+=.125){const p=motion.walkPose(f);const far=attachment('leftUpperArm',p.lean),near=attachment('rightUpperArm',p.lean);assert.ok(far.depth<layer('leftThigh').zIndex&&far.depth<layer('rightThigh').zIndex,'far arm paints over a thigh');assert.equal(near.depth,5);assert.deepEqual(near.point,motion.upperPoint(-34,-29,p.lean));}
});
test('far hand cannot protrude through the projected gap between upper legs below pelvis',()=>{
 let max=0;
 for(let f=0;f<90;f+=.125){const p=motion.walkPose(f),h=handHull(p);for(let y=105;y<=160;y+=.25){const hand=section(h,y),l=thighSection(layer('leftThigh').offset,p.angles.leftThigh,y),r=thighSection(layer('rightThigh').offset,p.angles.rightThigh,y);if(!hand||!l||!r)continue;const [first,second]=l[0]<=r[0]?[l,r]:[r,l];if(first[1]>=second[0])continue;max=Math.max(max,Math.min(hand[1],second[0])-Math.max(hand[0],first[1]));}}
 assert.ok(max<.05,`far hand crosses thigh gap by ${max.toFixed(3)} px`);
});
