import test from 'node:test';
import assert from 'node:assert/strict';
import {compileVoiceMatrix} from '../src/v2/library/voice-matrix.mjs';
const selected=[[1,'viktor','yard'],[3,'semenych','warehouse'],[5,'dima','machining'],[6,'petrovich','machining'],[7,'mihalych','machining'],[9,'alexander','assembly'],[12,'anna','quality'],[14,'elena','accounts']];
const fixture=()=>({status:'REVIEW_PENDING',publicationApproved:false,fps:30,sampleRate:24000,frames:1800,
 lines:selected.map(([index,actor,scene],i)=>({index,actor,scene,startFrame:20+i*100,endFrame:23+i*100,startSample:(20+i*100)*800,endSample:(20+i*100)*800+1700,samples:1700,text:'Проба',mouthFrames:['a','i','rest']}))});
test('all eight clips retain exact source windows and 12 silent frames at each end',()=>{
 const m=compileVoiceMatrix(fixture());
 assert.equal(m.frames,216);
 assert.deepEqual(m.clips.map(c=>c.actor),selected.map(x=>x[1]));
 assert.deepEqual(m.clips.map(c=>c.outputStartFrame),[0,27,54,81,108,135,162,189]);
 assert.equal(m.clips[0].speechStartFrame,12);
 assert.equal(m.clips[0].speechEndFrame,15);
 assert.equal(m.clips[0].sourceStartSample,16000);
 assert.equal(m.clips[0].sourceEndSample,17700);
 assert.deepEqual(m.clips[0].mouthFrames,['a','i','rest']);
 assert.equal(m.clips.at(-1).outputEndFrame,216);
});
test('invalid sources fail before audio or render',()=>{
 for(const change of [t=>t.publicationApproved=true,t=>t.lines.pop(),t=>t.lines[1].actor='viktor',t=>t.lines[1].scene='yard',t=>t.lines[0].startSample++,t=>t.lines[0].endSample+=800,t=>t.lines[0].mouthFrames[0]='invalid',t=>t.lines.push({...t.lines[0]})]){
  const t=fixture();change(t);assert.throws(()=>compileVoiceMatrix(t),/Invalid|Duplicate|Missing/);
 }
});
