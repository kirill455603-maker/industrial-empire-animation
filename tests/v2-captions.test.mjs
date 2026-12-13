import test from 'node:test';
import assert from 'node:assert/strict';
import {compileCaptions,captionAt} from '../src/v2/captions.mjs';
import spec from '../src/v2/style-probe.json' with {type:'json'};
const lines=()=>spec.beats.filter(b=>b.speaker).map((b,i)=>({speaker:b.speaker,text:b.text,startFrame:b.start+5,endFrame:b.start+[75,63,46][i]}));
test('caption windows follow measured speech, including bounded reading lead and tail',()=>{
 const cues=compileCaptions(lines());
 assert.deepEqual(cues.map(c=>[c.startFrame,c.endFrame]),[[93,171],[183,249],[363,412]]);
 for(let f=0;f<450;f++){
  const cue=cues.find(c=>f>=c.startFrame&&f<c.endFrame);
  assert.equal(captionAt(f,cues),cue?.text??'');
 }
 assert.equal(captionAt(300,cues),'');
 assert.equal(captionAt(449,cues),'');
});
test('caption validation rejects missing, mismatched and out-of-shot speech',()=>{
 for(const change of [l=>l.pop(),l=>l[0].speaker='petrovich',l=>l[1].text='wrong',l=>l[0].startFrame=89,l=>l[0].endFrame=181,l=>l[0].endFrame=95,l=>l[0].startFrame=95.5]){
  const l=lines();change(l);assert.throws(()=>compileCaptions(l));
 }
 const l=lines();l[0].startFrame=90;l[0].endFrame=180;
 assert.deepEqual([compileCaptions(l)[0].startFrame,compileCaptions(l)[0].endFrame],[90,180]);
});
