import test from 'node:test';
import assert from 'node:assert/strict';
import {frontPose} from '../src/characters/petrovich-front.mjs';
const rot=([x,y],a)=>{const r=a*Math.PI/180;return [x*Math.cos(r)-y*Math.sin(r),x*Math.sin(r)+y*Math.cos(r)];};
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-7,`${x} != ${y}`);
test('front weight shift keeps both authored ankle positions and boot angles fixed',()=>{
 let maxShift=0,maxBob=0;
 for(let f=0;f<=90;f+=.125){const p=frontPose(f);maxShift=Math.max(maxShift,Math.abs(p.hipShift));maxBob=Math.max(maxBob,p.bob);
  for(const [side,dx] of [['left',-1],['right',0]]){const a=p.angles[side+'Thigh'],b=p.angles[side+'Shin'],c=p.angles[side+'Foot'];const u=rot([dx,91],a),v=rot([0,101],a+b);near(p.hipShift+u[0]+v[0],dx);near(p.bob+u[1]+v[1],192);near(a+b+c,0);assert.ok(Math.abs(a)<12&&Math.abs(b)<20);}
  assert.ok(Math.abs(p.hipShift)<=7&&p.bob>=0&&p.bob<=1.5&&Math.abs(p.lean)<=2.5);
 }
 assert.ok(maxShift>=5&&maxBob>=1);assert.ok(frontPose(35).hipShift<0);
});
test('gesture eases from and to neutral without jumps and keeps head and arm motion coordinated',()=>{
 for(const f of [0,90]){const p=frontPose(f);near(p.hipShift,0);near(p.bob,0);near(p.lean,0);for(const k of ['leftThigh','rightThigh','leftShin','rightShin','leftFoot','rightFoot'])near(p.angles[k],0);}
 let prev=frontPose(0);for(let f=.125;f<=90;f+=.125){const p=frontPose(f);assert.ok(Math.abs(p.hipShift-prev.hipShift)<.12);for(const k of Object.keys(p.angles))assert.ok(Math.abs(p.angles[k]-prev.angles[k])<.9,k);prev=p;}
 assert.ok(frontPose(35).angles.rightUpperArm<-20&&frontPose(35).angles.rightForearm<-30);
});
