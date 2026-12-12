import test from 'node:test';
import assert from 'node:assert/strict';
import {samplePerformance,MOUTHS,GESTURES} from '../src/v2/performance.mjs';
import {EXPRESSION_IDS} from '../src/v2/expression-model.mjs';
test('the 450-frame V2 performance stays on authored cues and never animates speech for a listener',()=>{
 const mouths=new Set(),gestures=new Set(),shots=new Set(),blinks=new Set();
 for(let frame=0;frame<450;frame++){
  const p=samplePerformance(frame);assert.deepEqual(p,samplePerformance(frame));shots.add(p.shot);
  for(const [id,a] of Object.entries(p.actors)){
   assert.ok(EXPRESSION_IDS.includes(a.expression));assert.ok(Object.hasOwn(GESTURES,a.gesture));gestures.add(a.gesture);
   if(a.mouth!==null){assert.equal(p.speaker,id);assert.ok(Object.hasOwn(MOUTHS,a.mouth));mouths.add(a.mouth);}
   for(const [key,limit] of Object.entries({headTilt:6,bodyTilt:2.1,bob:1.7,leftArm:40,rightArm:40})){assert.ok(Number.isFinite(a[key])&&Math.abs(a[key])<=limit,key);}
   assert.ok(a.blink>=0&&a.blink<=1);if(a.blink===0)blinks.add(id);
  }
  if(frame%90===0||frame%90===89)for(const a of Object.values(p.actors)){assert.equal(a.mouth,null);assert.equal(a.leftArm,0);assert.equal(a.rightArm,0);}
 }
 assert.equal(mouths.size,5);assert.equal(gestures.size,4);assert.equal(shots.size,4);assert.equal(blinks.size,2);
 for(const frame of [-1,450,NaN,1.5])assert.throws(()=>samplePerformance(frame));
});
test('body gesture envelopes move continuously within each shot and speaking roles match the dialogue',()=>{
 for(let f=1;f<450;f++)for(const id of ['dima','petrovich']){
  const a=samplePerformance(f-1).actors[id],b=samplePerformance(f).actors[id];
  for(const k of ['leftArm','rightArm','bodyTilt','bob'])assert.ok(Math.abs(a[k]-b[k])<=6,k+' frame '+f);
 }
 assert.equal(samplePerformance(100).speaker,'dima');assert.equal(samplePerformance(200).speaker,'petrovich');assert.equal(samplePerformance(300).speaker,null);
 assert.equal(samplePerformance(400).speaker,'dima');
});

test('neutral gesture boundaries expose canonical positive zero for both arm angles',()=>{
 for(let f=0;f<450;f++)for(const actor of Object.values(samplePerformance(f).actors)){
  assert.equal(Object.is(actor.leftArm,-0),false);
  assert.equal(Object.is(actor.rightArm,-0),false);
 }
});
