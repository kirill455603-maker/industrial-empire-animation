import test from 'node:test';
import assert from 'node:assert/strict';
import * as clock from '../src/v2/library/timeline.mjs';

// Hand-checked fixture on the real warehouse clock. The mouth patterns
// are synthetic, so a one-frame shift or reset at a camera cut is observable.
const fixture=()=>({
 startFrame:150,endFrame:390,actors:['viktor','semenych'],
 shots:[{index:3,startFrame:150,endFrame:240},{index:4,startFrame:240,endFrame:330},{index:5,startFrame:330,endFrame:390}],
 lines:[
  {index:2,actor:'viktor',startFrame:150,endFrame:208,text:'Материалы всегда в наличии.',mouthFrames:Array.from({length:58},(_,i)=>i===0?'rest':i%2?'a':'o')},
  {index:3,actor:'semenych',startFrame:240,endFrame:370,text:'На складе есть. Но не для вас.',mouthFrames:Array.from({length:130},(_,i)=>i%2?'lip':'seal')}
 ],
 actions:[{id:'lid',startFrame:372,endFrame:385}]
});
const compile=(spec)=>{
 assert.equal(typeof clock.compileReviewFrames,'function','missing review-frame compiler');
 return clock.compileReviewFrames(spec);
};
test('excerpt preserves the original 30 fps clock and speaking actor across camera cuts',()=>{
 const f=compile(fixture());
 assert.equal(f.length,240);
 assert.deepEqual([f[0].sourceFrame,f[239].sourceFrame],[150,389]);
 assert.equal(f[0].shot,3);
 assert.equal(f[90].shot,4);
 assert.equal(f[179].shot,4);
 assert.equal(f[180].shot,5);
 assert.equal(f[180].speaker,'semenych');
 assert.equal(f[180].mouths.semenych,'seal');
 assert.equal(f[181].mouths.semenych,'lip');
 assert.equal(f[181].mouths.viktor,'rest');
 assert.equal(f[1].mouths.viktor,'a');
 assert.equal(f[57].mouths.viktor,'a');
 assert.equal(f[58].speaker,null);
 assert.equal(f[58].caption,'');
 assert.deepEqual(f[58].mouths,{viktor:'rest',semenych:'rest'});
 assert.equal(f[219].caption,'На складе есть. Но не для вас.');
 assert.equal(f[220].speaker,null);
});
test('action progress is anchored to the sound cue, not reset by cuts',()=>{
 const f=compile(fixture());
 assert.equal(f[221].actions.lid,0); // source 371
 assert.equal(f[222].actions.lid,0); // source 372
 assert.ok(Math.abs(f[228].actions.lid-6/13)<1e-12);
 assert.equal(f[235].actions.lid,1); // source 385
 assert.equal(f[239].actions.lid,1);
});
test('invalid clocks, unknown actors, overlapping lines, missing shots and invalid shapes are rejected',()=>{
 for(const change of [
  x=>x.endFrame=150,
  x=>x.lines[1].actor='dima',
  x=>{x.lines[1].startFrame=207;x.lines[1].mouthFrames=Array(163).fill('rest');},
  x=>x.shots[1].startFrame=241,
  x=>x.lines[0].mouthFrames[1]='unknown',
  x=>x.lines[0].mouthFrames.pop(),
  x=>x.actions[0].endFrame=391,
  x=>x.actions.push({...x.actions[0]})
 ]){const x=fixture();change(x);assert.throws(()=>compile(x),/Invalid|Unknown|Overlap|Gap|Duplicate/);}
});
