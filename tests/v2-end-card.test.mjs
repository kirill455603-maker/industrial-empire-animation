import test from 'node:test';
import assert from 'node:assert/strict';
import {END_CARD,sampleEndCard} from '../src/v2/end-card.mjs';
import spec from '../src/v2/style-probe.json' with {type:'json'};

test('draft end card matches the vertical scene clock and never grants brand approval',()=>{
 assert.equal(END_CARD.width,spec.width);assert.equal(END_CARD.height,spec.height);assert.equal(END_CARD.fps,spec.fps);
 assert.equal(END_CARD.duration/END_CARD.fps,3);
 assert.equal(END_CARD.publicationApproved,false);assert.equal(END_CARD.logoApproved,false);
 assert.equal(END_CARD.title,'INDUSTRIAL EMPIRE');assert.ok(END_CARD.cta.trim());
 assert.equal(spec.duration,450);
});
test('accent animation is bounded and settles for the final 66 frames',()=>{
 let previous=sampleEndCard(0);
 for(let f=1;f<END_CARD.duration;f++){
  const p=sampleEndCard(f);
  assert.ok(p.gearAngle>=-24&&p.gearAngle<=0);
  assert.ok(p.underlineWidth>=180&&p.underlineWidth<=600);
  assert.ok(p.gearAngle>=previous.gearAngle&&p.underlineWidth>=previous.underlineWidth);
  if(f>=24)assert.deepEqual(p,{gearAngle:0,underlineWidth:600,settled:true});
  previous=p;
 }
 for(const f of [-1,90,1.5,NaN])assert.throws(()=>sampleEndCard(f));
});
