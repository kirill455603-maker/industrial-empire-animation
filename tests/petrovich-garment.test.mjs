import test from 'node:test';
import assert from 'node:assert/strict';
import {garmentGeometry,pelvisGeometry} from '../src/characters/petrovich-garment.mjs';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);
test('one continuous garment follows actual offset joints and cuff at all bend angles',()=>{
 for(const [kind,knee,distal] of [['arm',[-10,51],[0,52]],['arm',[10,51],[0,52]],['leg',[-1,91],[0,101]],['leg',[0,91],[0,101]]]){
  for(let bend=-70;bend<=90;bend+=2){
   const g=garmentGeometry(kind,knee,distal,bend),a=bend*Math.PI/180;
   assert.deepEqual(g.joint,knee);
   near(g.tip[0],knee[0]-distal[1]*Math.sin(a));near(g.tip[1],knee[1]+distal[1]*Math.cos(a));
   assert.equal((g.path.match(/M/g)||[]).length,1);assert.equal((g.path.match(/L/g)||[]).length,2);
   near(Math.hypot(g.tip[0]-g.end[0],g.tip[1]-g.end[1]),g.inset);
   assert.ok(g.inset>0&&g.inset<distal[1]);
  }
 }
});
test('pelvis edges meet the authored thigh sides without crossing the frontal crotch in neutral pose',()=>{
 const front=pelvisGeometry('front',0,0);
 assert.ok(front.leftJoin[0]<front.leftInner[0]&&front.leftInner[0]<front.rightInner[0]&&front.rightInner[0]<front.rightJoin[0]);
 near(front.rightJoin[0],34+27.5);near(front.rightJoin[1],105);
 for(const view of ['front','side'])for(let a=-12;a<=12;a+=1){
  const p=pelvisGeometry(view,a,-a);
  assert.ok(!/NaN|Infinity/.test(p.fill+p.outline));assert.ok(p.fill.endsWith('Z'));
  near(Math.hypot(p.leftJoin[0]-p.leftInner[0],p.leftJoin[1]-p.leftInner[1]),55);
  near(Math.hypot(p.rightJoin[0]-p.rightInner[0],p.rightJoin[1]-p.rightInner[1]),55);
 }
});
