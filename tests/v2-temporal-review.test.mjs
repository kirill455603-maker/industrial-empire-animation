import test from 'node:test';
import assert from 'node:assert/strict';
import {inspectTemporal} from '../src/v2/temporal-review.mjs';
const options={width:4,height:1,duration:40,beats:[{start:0,end:20},{start:20,end:40}]};
const moving=()=>Uint8Array.from({length:160},(_,i)=>[30,60,90,120][i%4]+Math.floor(i/4)%20+(i>=80?50:0));
test('authored cuts are measured separately from within-shot movement',()=>{
 const r=inspectTemporal(moving(),options);
 assert.equal(r.diagnosticsPassed,true);assert.equal(r.frames,40);
 assert.deepEqual(r.cutMeasurements,[{frame:20,mad:31}]);
 assert.equal(r.maximumWithinShotMAD,1);assert.equal(r.artisticReview,'pending');
});
test('flat frames, long still runs and unexpected jumps are detected',()=>{
 const flat=moving();flat.fill(0,8,12);assert.ok(inspectTemporal(flat,options).flatFrames.includes(2));
 const still=moving();for(let i=0;i<20;i++)still.set([30,60,90,120],i*4);
 assert.deepEqual(inspectTemporal(still,options).nearStillRuns,[{startFrame:0,endFrame:19,transitions:19}]);
 const jump=moving();jump.set([180,190,200,210],16);
 assert.ok(inspectTemporal(jump,options).unexpectedTransitions.some(x=>x.frame===4));
});
test('missing frames and invalid editorial boundaries fail closed',()=>{
 assert.throws(()=>inspectTemporal(moving().slice(1),options));
 assert.throws(()=>inspectTemporal(moving(),{...options,beats:[{start:1,end:40}]}));
 assert.throws(()=>inspectTemporal(moving(),{...options,beats:[{start:0,end:39}]}));
});
