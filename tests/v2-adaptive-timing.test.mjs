import test from 'node:test';
import assert from 'node:assert/strict';
import spec from '../src/v2/style-probe.json' with {type:'json'};
import {adaptiveFrameAt,validateAdaptiveTimeline} from '../src/v2/adaptive-timing.mjs';
function fixture(){
 let start=0;
 return spec.beats.map((b,i)=>{
  const length=[90,94,133,90,159][i],end=start+length;
  const t={start,end,sourceStart:b.start,sourceEnd:b.end,speaker:b.speaker,text:b.text,
   audioStart:b.speaker?start+5:null,audioEnd:b.speaker?end-5:null};
  start=end;return t;
 });
}
test('adaptive shot endpoints, monotonic frames and speech windows',()=>{
 const t=fixture();assert.equal(validateAdaptiveTimeline(t),566);
 for(const shot of t){
  assert.equal(adaptiveFrameAt(shot.start,t).source,shot.sourceStart);
  assert.equal(adaptiveFrameAt(shot.end-1,t).source,shot.sourceEnd-1);
  let prev=-1;
  for(let f=shot.start;f<shot.end;f++){
   const x=adaptiveFrameAt(f,t);assert.ok(x.source>=prev);prev=x.source;
   const speaking=shot.audioStart!==null&&f>=shot.audioStart&&f<shot.audioEnd;
   assert.equal(x.speaker,speaking?shot.speaker:null);
   assert.equal(x.caption,speaking?shot.text:'');
  }
 }
 assert.throws(()=>adaptiveFrameAt(566,t));
});
test('reject overlap, truncation and silent shot modification',()=>{
 for(const patch of [t=>t[1].start++,t=>t[2].audioEnd=t[2].end,t=>t[0].audioStart=1,t=>t[4].sourceEnd--]){
  const t=fixture();patch(t);assert.throws(()=>validateAdaptiveTimeline(t));
 }
});

test('metadata boundary rejects malformed untyped JSON input',()=>{
 for(const invalid of [null,false,0,'',{},[],[null]])assert.throws(()=>validateAdaptiveTimeline(invalid));
});
