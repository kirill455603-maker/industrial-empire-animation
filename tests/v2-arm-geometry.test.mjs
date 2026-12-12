import test from 'node:test';
import assert from 'node:assert/strict';
import {armGeometry,BODY_WIDTH} from '../src/v2/arm-geometry.mjs';
import {samplePerformance,GESTURES} from '../src/v2/performance.mjs';

test('arm articulation preserves both link lengths and keeps shoulder-local attachment for every pose',()=>{
 let bent=0;
 for(let f=0;f<450;f++)for(const p of Object.values(samplePerformance(f).actors)){
  for(const [side,angle] of [['left',p.leftArm],['right',p.rightArm]]){
   const g=armGeometry(side,angle,p.gesture);
   assert.deepEqual(g.elbow,{x:-8,y:112});
   assert.ok(Math.abs(Math.hypot(g.wrist.x-g.elbow.x,g.wrist.y-g.elbow.y)-100)<.002);
   assert.ok(g.bend>=0&&g.bend<=48);
   assert.equal(g.path,'M0 0 L-8 112 L'+g.wrist.x+' '+g.wrist.y);
   if(g.bend>0){bent++;assert.ok(g.wrist.x<=g.elbow.x);assert.ok(g.wrist.y<=212);}
   if(angle===0)assert.equal(g.bend,0);
  }
 }
 assert.ok(bent>100);
});
test('elbow bends are continuous, mirror symmetric and follow existing gesture envelopes',()=>{
 for(let f=1;f<450;f++)for(const id of ['dima','petrovich']){
  const a=samplePerformance(f-1).actors[id],b=samplePerformance(f).actors[id];
  for(const [side,key] of [['left','leftArm'],['right','rightArm']]){
   const x=armGeometry(side,a[key],a.gesture),y=armGeometry(side,b[key],b.gesture);
   assert.ok(Math.abs(x.bend-y.bend)<=7);
   assert.ok(Math.hypot(x.wrist.x-y.wrist.x,x.wrist.y-y.wrist.y)<=13);
  }
 }
 assert.deepEqual(armGeometry('left',27,'shrug'),armGeometry('right',-27,'shrug'));
 for(const [id,[l,r]] of Object.entries(GESTURES)){
  if(l)assert.ok(armGeometry('left',l,id).bend>0);
  if(r)assert.ok(armGeometry('right',r,id).bend>0);
 }
 assert.throws(()=>armGeometry('left',-27,'shrug'));
 assert.throws(()=>armGeometry('right',-40,'rest'));
 assert.throws(()=>armGeometry('left',NaN,'rest'));
 assert.ok(BODY_WIDTH.petrovich>BODY_WIDTH.dima);
});
