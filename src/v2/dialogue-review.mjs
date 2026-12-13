import spec from './style-probe.json' with {type:'json'};
import {compileCaptions,captionAt} from './captions.mjs';
import {MOUTHS,samplePerformance} from './performance.mjs';
import {frameActors} from './framing.mjs';

export const SYNC_PROFILE=Object.freeze({sampleRate:6000,maxSearchMs:100,maxLagMs:1000/30,minCorrelation:.90});
export function inspectScript(scene=spec){
 let cursor=0;
 if(scene.fps!==30||!Number.isInteger(scene.duration)||scene.duration/scene.fps<15||scene.duration/scene.fps>90||!Array.isArray(scene.characters)||!Array.isArray(scene.beats))throw new Error('Invalid script clock');
 for(const b of scene.beats){
  if(b.start!==cursor||!Number.isInteger(b.end)||b.end<=cursor||b.end>scene.duration||typeof b.text!=='string'||(b.speaker===null?b.text!=='':!scene.characters.includes(b.speaker)||!b.text.trim()))throw new Error('Invalid script beat');
  cursor=b.end;
 }
 if(cursor!==scene.duration||!scene.beats.some(b=>b.speaker!==null))throw new Error('Incomplete script');
 return {durationSeconds:scene.duration/scene.fps,beats:scene.beats.length,dialogueLines:scene.beats.filter(b=>b.speaker!==null).length,structuralChecksPassed:true,scriptQualityScore:null,scriptGate:'pending'};
}
export function inspectDialogue(report,props,pcm){
 if(report?.sync!=='piper-native-phoneme-duration'||props?.voiceSource!=='piper'||props.sceneMix!==true||props.frameStep!==1||report.sampleRate!==48000||report.durationSeconds!==spec.duration/spec.fps||JSON.stringify(props.dialogueLines)!==JSON.stringify(report.lines))throw new Error('Mismatched dialogue inputs');
 const cues=compileCaptions(report.lines);
 const {voiceFrames,mouthFrames}=props;
 if(!Array.isArray(voiceFrames)||voiceFrames.length!==spec.duration||!Array.isArray(mouthFrames)||mouthFrames.length!==spec.duration||!(pcm instanceof Int16Array)||pcm.length!==spec.duration*1600)throw new Error('Invalid dialogue tracks');
 for(const line of report.lines){
  if(!Number.isInteger(line.samples)||line.samples<=0||line.endFrame!==line.startFrame+Math.ceil(line.samples/1600)||!Number.isFinite(line.tempo)||line.tempo<1||line.tempo>1.5)throw new Error('Invalid speech sample timing');
 }
 let audible=0,open=0;
 for(let f=0;f<spec.duration;f++){
  let ss=0;
  for(let i=f*1600;i<(f+1)*1600;i++)ss+=pcm[i]*pcm[i];
  const rms=Math.sqrt(ss/1600),level=rms<120?0:rms<1100?1:rms<3300?2:3;
  const line=report.lines.find(l=>l.startFrame<=f&&f<l.endFrame);
  if(level!==voiceFrames[f]||!Object.hasOwn(MOUTHS,mouthFrames[f]))throw new Error('Dialogue frame mismatch '+f);
  if(level&&!line||mouthFrames[f]!=='closed'&&(!line||!level))throw new Error('Speech or mouth outside assigned slot '+f);
  if(level){
   audible++;
   if(samplePerformance(f).speaker!==line.speaker||!frameActors(f).some(a=>a.actor===line.speaker)||captionAt(f,cues)!==line.text)throw new Error('Speaker or caption mismatch '+f);
  }
  if(mouthFrames[f]!=='closed')open++;
 }
 const lines=report.lines.map(l=>({speaker:l.speaker,startFrame:l.startFrame,endFrame:l.endFrame,audibleFrames:voiceFrames.slice(l.startFrame,l.endFrame).filter(Boolean).length,mouthOpenFrames:mouthFrames.slice(l.startFrame,l.endFrame).filter(m=>m!=='closed').length}));
 if(lines.some(l=>!l.audibleFrames||!l.mouthOpenFrames)||new Set(mouthFrames).size<4)throw new Error('Insufficient dialogue activity');
 return {frames:spec.duration,audibleFrames:audible,mouthOpenFrames:open,lines,captions:cues,trackChecksPassed:true,perceptualSync:'pending'};
}
export function measureAudioLag(reference,encoded,start,end){
 const {sampleRate,maxSearchMs,maxLagMs,minCorrelation}=SYNC_PROFILE;
 const radius=sampleRate*maxSearchMs/1000;
 if(!(reference instanceof Int16Array)||!(encoded instanceof Int16Array)||!Number.isInteger(start)||!Number.isInteger(end)||start<radius||end+radius>encoded.length||end>reference.length||end-start<sampleRate/5)throw new Error('Invalid correlation window');
 function corr(lag){
  let x=0,y=0,xx=0,yy=0,xy=0;const n=end-start;
  for(let i=start;i<end;i++){const a=reference[i],b=encoded[i+lag];x+=a;y+=b;xx+=a*a;yy+=b*b;xy+=a*b;}
  const den=Math.sqrt(Math.max(0,xx-x*x/n)*Math.max(0,yy-y*y/n));
  return den>0?(xy-x*y/n)/den:-1;
 }
 let best=-Infinity,lag=0;
 const tryLag=k=>{const c=corr(k);if(c>best){best=c;lag=k;}};
 for(let k=-radius;k<=radius;k+=6)tryLag(k);
 const coarse=lag;
 for(let k=Math.max(-radius,coarse-5);k<=Math.min(radius,coarse+5);k++)tryLag(k);
 const lagMs=lag*1000/sampleRate;
 return {lagSamples:lag,lagMs:Math.round(lagMs*1000)/1000,correlation:Math.round(best*10000)/10000,passed:Math.abs(lagMs)<=maxLagMs&&best>=minCorrelation};
}
