import test from 'node:test';
import assert from 'node:assert/strict';
import {compileReviewFrames} from '../src/v2/library/timeline.mjs';

const fixture=()=>({startFrame:240,endFrame:390,actors:['semenych','viktor'],
 shots:[{index:4,startFrame:240,endFrame:330},{index:5,startFrame:330,endFrame:390}],
 lines:[{index:3,actor:'semenych',startFrame:240,endFrame:370,text:'На складе есть. Но не для вас.',
 mouthFrames:Array(130).fill('a'),captionWindows:[
 {startFrame:241,endFrame:279,text:'На складе есть.'},{startFrame:291,endFrame:325,text:'Но не для вас.'}]}],actions:[]});
test('punchline does not appear until its independently aligned start frame',()=>{
 const f=compileReviewFrames(fixture());
 assert.equal(f[0].caption,'');
 assert.equal(f[1].caption,'На складе есть.');
 assert.equal(f[38].caption,'На складе есть.');
 assert.equal(f[39].caption,'');
 assert.equal(f[50].caption,'');
 assert.equal(f[51].caption,'Но не для вас.');
 assert.equal(f[84].caption,'Но не для вас.');
 assert.equal(f[85].caption,'');
 assert.equal(f[90].speaker,'semenych');
 assert.equal(f[90].mouths.semenych,'a');
 assert.equal(f[90].caption,'');
});
test('caption windows must preserve text and remain within nonoverlapping dialogue',()=>{
 for(const change of [x=>x[0].startFrame=239,x=>x[0].endFrame=292,x=>x[1].endFrame=371,x=>x[1].text='Изменённый текст.',x=>x.pop()]){
  const spec=fixture();change(spec.lines[0].captionWindows);
  assert.throws(()=>compileReviewFrames(spec),/Invalid caption/);
 }
});
