import test from 'node:test';
import assert from 'node:assert/strict';
import {sidePose,WALK_CYCLE} from '../src/characters/dima-motion.mjs';
const rad=a=>a*Math.PI/180;
// Forward kinematics of the established profile rig: shoulder, 70px upper arm,
// 58px forearm. The result is a wrist separation proxy, not a pixel mask test.
const wrist=(pose,side)=>{
 const lean=rad(pose.bodyLean),a=lean+rad(pose.angles[side+'UpperArm']),b=a+rad(pose.angles[side+'Forearm']);
 const ox=side==='left'?-20:2,oy=-169;
 return [ox*Math.cos(lean)-oy*Math.sin(lean)-70*Math.sin(a)-58*Math.sin(b),111+ox*Math.sin(lean)+oy*Math.cos(lean)+70*Math.cos(a)+58*Math.cos(b)];
};
test('profile wrist tracks separate for most of the stride, with a readable arm swing',()=>{
 let count=0,clear=0,total=0;
 for(let f=0;f<WALK_CYCLE;f+=.125){
  const pose=sidePose(f),l=wrist(pose,'left'),r=wrist(pose,'right');
  const separation=Math.abs(l[0]-r[0]);
  total+=separation;clear+=Number(separation>=40);count++;
 }
 assert.ok(clear/count>=.77,`wrist separation for only ${(100*clear/count).toFixed(1)}% of cycle`);
 assert.ok(total/count>=75,'mean projected wrist separation too small');
});
test('profile wrist tracks stay continuous and keep a conservative hand envelope inside the frame',()=>{
 for(const side of ['left','right']){
  let previous;
  for(let f=0;f<90;f+=.125){
   const pose=sidePose(f),p=wrist(pose,side),q=wrist(sidePose(f+WALK_CYCLE),side);
   assert.ok(Math.hypot(p[0]-q[0],p[1]-q[1])<1e-8);
   if(previous)assert.ok(Math.hypot(p[0]-previous[0],p[1]-previous[1])<2,'wrist jump');
   const x=pose.x+p[0]*1.95;
   assert.ok(x-35*1.95>0&&x+35*1.95<1080,'hand envelope outside portrait frame');
   previous=p;
  }
 }
});
