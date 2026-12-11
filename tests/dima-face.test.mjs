import test from 'node:test';
import assert from 'node:assert/strict';
import {facePose} from '../src/characters/dima-face.mjs';
const eps=1e-8;
const mouthKeys=['halfWidth','cornerY','upper','lower','fillOpacity','teethOpacity'];
test('blink closes and opens continuously in both views',()=>{
 for(const view of ['front','side']){
  assert.equal(facePose(view,0).eyeOpen,1);
  assert.equal(facePose(view,19.5).eyeOpen,0);
  assert.equal(facePose(view,64.5).eyeOpen,0);
  assert.equal(facePose(view,25).eyeOpen,1);
  for(let f=0;f<89;f+=.125){
   const a=facePose(view,f).eyeOpen,b=facePose(view,f+.125).eyeOpen;
   assert.ok(a>=0&&a<=1);
   assert.ok(Math.abs(a-b)<.08,'eyelid jumps');
  }
 }
});
test('surprise eases in and out only in the gesturing view',()=>{
 assert.equal(facePose('front',0).surprise,0);
 assert.equal(facePose('front',35).surprise,1);
 assert.equal(facePose('front',55).surprise,0);
 for(let f=0;f<89;f+=.125){
  const a=facePose('front',f),b=facePose('front',f+.125);
  assert.ok(Math.abs(a.surprise-b.surprise)<.05,'expression jumps');
  assert.equal(facePose('side',f).surprise,0);
 }
});
test('viseme contours interpolate without a topology jump and close before the cut',()=>{
 assert.equal(facePose('front',17).mouth.lower,26);
 assert.equal(facePose('front',28).mouth.halfWidth,8);
 assert.equal(facePose('front',39).mouth.halfWidth,5);
 assert.equal(facePose('front',50).mouth.halfWidth,17);
 assert.equal(facePose('front',61).mouth.fillOpacity,0);
 assert.equal(facePose('front',72).mouth.teethOpacity,1);
 assert.deepEqual(facePose('front',89).mouth,facePose('front',0).mouth);
 for(let f=0;f<89;f+=.125){
  const a=facePose('front',f).mouth,b=facePose('front',f+.125).mouth;
  assert.ok(a.upper<=a.lower+eps);
  assert.ok(a.halfWidth>=5&&a.halfWidth<=17);
  for(const k of mouthKeys)assert.ok(Math.abs(a[k]-b[k])<(k.endsWith('Opacity')?.06:1.6),'mouth jump: '+k);
  assert.deepEqual(facePose('side',f).mouth,facePose('side',0).mouth);
 }
});
