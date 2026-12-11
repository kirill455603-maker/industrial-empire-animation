import test from 'node:test';
import assert from 'node:assert/strict';
import {HIP_Y,THIGH_OUTER_RADIUS,pelvisGeometry,thighEdge} from '../src/characters/dima-pelvis.mjs';
import {sidePose} from '../src/characters/dima-motion.mjs';
import {readFileSync} from 'node:fs';
const m=JSON.parse(readFileSync(new URL('../src/characters/dima-manifest.json',import.meta.url),'utf8'));
test('front pelvis aligns to both existing thigh edges and keeps the crotch between legs',()=>{
 const l=m.layers.find(e=>e.id==='front-leftThigh'),r=m.layers.find(e=>e.id==='front-rightThigh');
 assert.equal(l.offset[1],HIP_Y);assert.equal(r.offset[1],HIP_Y);
 const g=pelvisGeometry('front');
 assert.deepEqual(g.leftJoin,[l.offset[0]-THIGH_OUTER_RADIUS,150]);
 assert.deepEqual(g.rightJoin,[r.offset[0]+THIGH_OUTER_RADIUS,150]);
 assert.match(g.outline,/M-8 150 Q0 138 8 150/);
 assert.ok(g.fill.endsWith('Z'));
});
test('profile pelvis follows the existing near hip throughout the entire walking cycle',()=>{
 const hip=m.layers.find(e=>e.id==='side-rightThigh');
 assert.equal(hip.offset[0],7);assert.equal(hip.offset[1],HIP_Y);
 let prior;
 for(let f=0;f<90;f+=.125){
  const a=sidePose(f).angles.rightThigh,g=pelvisGeometry('side',a);
  for(const [edge,join] of [[-1,g.leftJoin],[1,g.rightJoin]]){
   assert.deepEqual(join,thighEdge(hip.offset[0],a,edge,35));
   assert.ok(Math.abs(Math.hypot(join[0]-hip.offset[0],join[1]-HIP_Y)-Math.hypot(35,35))<1e-8);
   assert.ok(join.every(Number.isFinite));
  }
  assert.ok(Math.abs(Math.hypot(g.rightJoin[0]-g.leftJoin[0],g.rightJoin[1]-g.leftJoin[1])-70)<1e-8);
  assert.ok(!/NaN|Infinity/.test(g.fill+g.outline));
  if(prior)assert.ok(Math.hypot(g.leftJoin[0]-prior[0],g.leftJoin[1]-prior[1])<3);
  prior=g.leftJoin;
 }
 assert.throws(()=>pelvisGeometry('invalid'));
});
