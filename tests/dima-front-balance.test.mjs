import test from 'node:test';
import assert from 'node:assert/strict';
import {frontPose,LEG_UPPER,LEG_LOWER} from '../src/characters/dima-motion.mjs';
import {pelvisGeometry,thighEdge} from '../src/characters/dima-pelvis.mjs';
const rad=a=>a*Math.PI/180;
test('front gesture shifts hips toward the supporting side and keeps both boots planted',()=>{
  assert.ok(frontPose(35).hipShift < -5);
  assert.equal(frontPose(0).hipShift,0);
  assert.equal(frontPose(89).hipShift,0);
  let prior;
  for(let f=0;f<90;f+=.125){
    const p=frontPose(f);
    assert.ok(p.hipShift<=1e-8&&p.hipShift>=-10);
    for(const side of ['left','right']){
      const a=p.angles[side+'Thigh'],b=a+p.angles[side+'Shin'];
      const x=p.hipShift-LEG_UPPER*Math.sin(rad(a))-LEG_LOWER*Math.sin(rad(b));
      const y=p.bob+LEG_UPPER*Math.cos(rad(a))+LEG_LOWER*Math.cos(rad(b));
      assert.ok(Math.abs(x)<1e-7,'boot slides horizontally');
      assert.ok(Math.abs(y-(LEG_UPPER+LEG_LOWER))<1e-7,'boot rises or sinks');
      assert.ok(Math.abs(b+p.angles[side+'Foot'])<1e-7,'boot rotates');
      assert.ok(Math.abs(p.angles[side+'Shin'])<20,'exaggerated frontal knee');
      if(prior)assert.ok(Math.abs(a-prior.angles[side+'Thigh'])<.5,'leg jumps');
    }
    if(prior)assert.ok(Math.abs(p.hipShift-prior.hipShift)<.2);
    prior=p;
  }
});
test('front trouser edges track both rotating thighs with an open crotch',()=>{
  let prior;
  for(let f=0;f<90;f+=.125){
    const {angles:a}=frontPose(f);
    const g=pelvisGeometry('front',a.rightThigh,a.leftThigh);
    assert.deepEqual(g.leftJoin,thighEdge(-43,a.leftThigh,-1,39));
    assert.deepEqual(g.rightJoin,thighEdge(43,a.rightThigh,1,39));
    assert.ok(thighEdge(-43,a.leftThigh,1,39)[0]<thighEdge(43,a.rightThigh,-1,39)[0]);
    assert.ok(!/NaN|Infinity/.test(g.fill+g.outline));
    if(prior)for(const k of ['leftJoin','rightJoin'])assert.ok(Math.hypot(g[k][0]-prior[k][0],g[k][1]-prior[k][1])<.6);
    prior=g;
  }
});
