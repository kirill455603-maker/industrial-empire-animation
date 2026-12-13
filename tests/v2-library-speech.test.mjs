import test from 'node:test';
import assert from 'node:assert/strict';
import * as speech from '../src/v2/library/speech.mjs';
const p=(startSeconds,endSeconds,label)=>({startSeconds,endSeconds,label});
const compile=(...args)=>{assert.equal(typeof speech.compileTrack,'function','missing candidate compiler');return speech.compileTrack(...args)};
test('silence, eight mouth shapes and exact sample clock',()=>{
 const labels=['a','o','u','ɪ','pʲ','fʲ','tɕ'];
 const phones=labels.map((label,i)=>p((i+1)/30,(i+2)/30,label));
 assert.deepEqual(compile(phones,7200).frames,['rest','a','o','u','i','seal','lip','consonant','rest']);
});
test('aggregate adjacent equal shapes; audit unrepresented short phones and pad the last frame',()=>{
 const r=compile([p(0,.01,'a'),p(.01,.02,'ɐ'),p(.02,.025,'p'),p(.025,.034,'k')],816);
 assert.deepEqual(r.frames,['a','rest']);
 assert.deepEqual(r.unrepresented,[2,3]);
});
test('unknown phones, overlap and invalid sample clocks fail closed',()=>{
 for(const [phones,samples] of [[[p(0,.02,'spn')],800],[[p(0,.03,'a'),p(.02,.03,'o')],800],[[p(0,.04,'a')],800],[[p(0,.02,'a')],0]]){
  assert.throws(()=>compile(phones,samples),/Invalid|Unmapped/);
 }
});
