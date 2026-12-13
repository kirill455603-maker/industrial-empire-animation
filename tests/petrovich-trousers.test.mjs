import test from 'node:test';
import assert from 'node:assert/strict';
import * as garment from '../src/characters/petrovich-garment.mjs';
import {walkPose} from '../src/characters/petrovich-motion.mjs';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);
test('each profile hip panel follows only its own thigh, at its own depth and fabric color',()=>{
 for(let f=0;f<90;f+=.125){
  const p=walkPose(f);
  for(const [side,x,z,color] of [['left',-20,-3,'#465b68'],['right',16,0,'#526b79']]){
   const angle=p.angles[side+'Thigh'],a=angle*Math.PI/180;
   const g=garment.profileHipGeometry(side,angle);
   assert.equal(g.zIndex,z);assert.equal(g.color,color);
   for(const [edge,join,control] of [[-1,g.leftJoin,g.leftControl],[1,g.rightJoin,g.rightControl]]){
    near(join[0],x+edge*27.5*Math.cos(a)-33*Math.sin(a));
    near(join[1],72+edge*27.5*Math.sin(a)+33*Math.cos(a));
    near(join[0]-control[0],-18*Math.sin(a));near(join[1]-control[1],18*Math.cos(a));
   }
   assert.ok(g.fill.endsWith('Z'));assert.ok(!/NaN|Infinity/.test(g.fill+g.outline));
   assert.equal((g.outline.match(/M/g)||[]).length,2);assert.ok(!g.outline.includes(' L'),'no transverse seam at thigh join');
  }
 }
});
test('front crotch remains open, with a deeper rounded seam and exact original thigh joins',()=>{
 const p=garment.pelvisGeometry('front');
 assert.ok(p.leftInner[0]<p.rightInner[0]);
 for(const [join,control] of [[p.leftInner,p.leftInnerControl],[p.rightInner,p.rightInnerControl]]){
  assert.ok(control[1]>94&&control[1]<join[1]);
 }
});
