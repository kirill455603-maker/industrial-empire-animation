import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {getCharacterProfile} from '../src/characters/character-profiles.mjs';
import {sampleAction} from '../src/characters/motion-library.mjs';
import {sampleLeg,contourSupport} from '../src/characters/rig-motion.mjs';
for(const id of ['viktor','alexander','mikhailych','anna','semyonych','elena']){
 test(id+' motion matches authored rig and reaches its targets',()=>{
  const m=JSON.parse(readFileSync(new URL('../src/characters/'+id+'-manifest.json',import.meta.url)));
  const p=getCharacterProfile(id),g=p.parameters.gait;
  for(const view of ['front','side'])for(const side of ['left','right']){
   assert.deepEqual(m.layers.find(l=>l.view===view&&l.bone===side+'Shin').offset,[0,g.upper]);
   assert.deepEqual(m.layers.find(l=>l.view===view&&l.bone===side+'Foot').offset,[0,g.lower]);
  }
  assert.equal(g.contact.kind,'contour');
  assert.equal(contourSupport(g.contact,0),32.75);
  for(let i=0;i<=480;i++){
   const frame=i*g.cycle/480;
   for(const shift of [0,.5]){
    const l=sampleLeg(p,frame,shift),a=l.thigh*Math.PI/180,b=(l.thigh+l.knee)*Math.PI/180;
    assert.ok(Math.abs(-g.upper*Math.sin(a)-g.lower*Math.sin(b)-l.x)<1e-5,id+' ankle x');
    assert.ok(Math.abs(g.upper*Math.cos(a)+g.lower*Math.cos(b)-l.y)<1e-5,id+' ankle y');
    assert.ok(Math.abs(l.y+l.bob+contourSupport(g.contact,l.pitch)+l.lift-g.ankle-g.contact.groundOffset)<1e-6);
   }
   for(const [view,action] of [['front','standing-gesture'],['side','walking']]){
    const pose=sampleAction(id,view,action,frame);
    assert.ok([pose.x,pose.bob,pose.lean,pose.hipShift,...Object.values(pose.angles)].every(Number.isFinite));
   }
  }
 });
}

test('batch walking has a reasonably extended knee at midstance',()=>{
 for(const id of ['viktor','alexander','mikhailych','anna','semyonych','elena']){
  const p=getCharacterProfile(id),g=p.parameters.gait;
  for(const fraction of [.45,.5,.55]){
   const leg=sampleLeg(p,g.cycle*g.stance*fraction);
   assert.ok(leg.inStance);
   assert.ok(Math.abs(leg.knee)<=38,id+' midstance knee '+leg.knee+'°');
  }
 }
});

test('batch walking carries weight without a sustained crouch throughout stance',()=>{
 for(const id of ['viktor','alexander','mikhailych','anna','semyonych','elena']){
  const p=getCharacterProfile(id), g=p.parameters.gait;
  const stance=Array.from({length:120},(_,i)=>sampleLeg(p,i*g.cycle*g.stance/120));
  const average=stance.reduce((sum,leg)=>sum+Math.abs(leg.knee),0)/stance.length;
  assert.ok(average<31,id+' mean stance knee '+average+'°');
  assert.ok(stance.every(leg=>Math.abs(leg.knee)>12),id+' stance leaves flexion margin');
 }
});
