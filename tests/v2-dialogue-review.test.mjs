import test from 'node:test';
import assert from 'node:assert/strict';
import {inspectScript,inspectDialogue,measureAudioLag} from '../src/v2/dialogue-review.mjs';
import spec from '../src/v2/style-probe.json' with {type:'json'};
const fixture=()=>{
 const lines=spec.beats.filter(b=>b.speaker).map(b=>({speaker:b.speaker,text:b.text,startFrame:b.start+5,endFrame:b.start+15,samples:16000,tempo:1}));
 const pcm=new Int16Array(450*1600),voiceFrames=Array(450).fill(0),mouthFrames=Array(450).fill('closed');
 for(const l of lines)for(let f=l.startFrame;f<l.endFrame;f++){pcm.fill(2000,f*1600,(f+1)*1600);voiceFrames[f]=2;mouthFrames[f]=['open','round','wide','small'][f%4];}
 const report={sync:'piper-native-phoneme-duration',sampleRate:48000,durationSeconds:15,lines};
 return [report,{voiceSource:'piper',sceneMix:true,frameStep:1,dialogueLines:structuredClone(lines),voiceFrames,mouthFrames},pcm];
};
test('structural script checks do not substitute for the 85-point editorial gate',()=>{
 assert.equal(inspectScript().scriptGate,'pending');assert.equal(inspectScript().dialogueLines,3);
 const s=structuredClone(spec);s.beats[1].speaker='unknown';assert.throws(()=>inspectScript(s));
});
test('all audible frames must have the intended visible speaker, caption and matching PCM energy',()=>{
 const r=inspectDialogue(...fixture());assert.equal(r.audibleFrames,30);assert.equal(r.mouthOpenFrames,30);
 for(const change of [x=>x[1].voiceFrames[0]=1,x=>x[1].mouthFrames[0]='open',x=>x[1].dialogueLines[0].text='wrong',x=>x[0].lines[0].samples=100,x=>x[2][0]=32767]){
  const x=fixture();change(x);assert.throws(()=>inspectDialogue(...x));
 }
});
test('correlation detects actual decoded waveform shift, including an out-of-tolerance delay',()=>{
 const ref=new Int16Array(12000);
 let state=17;
 for(let i=0;i<ref.length;i++){state=(Math.imul(state,1664525)+1013904223)>>>0;ref[i]=(state>>>16)-32768;}
 for(const delay of [0,60,300]){
  const enc=new Int16Array(ref.length);enc.set(ref.slice(0,ref.length-delay),delay);
  const a=measureAudioLag(ref,enc,1000,10000);
  assert.equal(a.lagSamples,delay);assert.equal(a.passed,delay<=200);
 }
});
