import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {inspectScript,inspectDialogue,measureAudioLag,SYNC_PROFILE} from '../src/v2/dialogue-review.mjs';
const read=p=>JSON.parse(readFileSync(p,'utf8'));
const hash=p=>createHash('sha256').update(readFileSync(p)).digest('hex');
const voice=read('out/v2-piper-voice-report.json'),props=read('out/v2-scene-props.json'),mix=read('out/v2-scene-mix-report.json'),evidence=read('out/v2-review-evidence/evidence.json');
const dialogue='out/v2-piper-dialogue.wav',mixed='out/v2-scene-mix.wav',video='out/v2-scene-review.mp4';
if(hash(dialogue)!==voice.sha256||hash(mixed)!==mix.mixSHA256||mix.dialogueSHA256!==voice.sha256||hash(video)!==evidence.source.videoSHA256)throw new Error('Audio review lineage mismatch');
function decode(path,rate){
 const b=execFileSync('ffmpeg',['-v','error','-xerror','-i',path,'-map','0:a:0','-ac','1','-ar',String(rate),'-f','s16le','-'],{timeout:120000,maxBuffer:8*1024*1024});
 if(b.length%2)throw new Error('Invalid PCM');
 const pcm=new Int16Array(b.length/2);
 for(let i=0;i<pcm.length;i++)pcm[i]=b.readInt16LE(i*2);
 return pcm;
}
const script=inspectScript(),tracks=inspectDialogue(voice,props,decode(dialogue,48000));
const reference=decode(mixed,SYNC_PROFILE.sampleRate),encoded=decode(video,SYNC_PROFILE.sampleRate);
const perFrame=SYNC_PROFILE.sampleRate/30;
const alignment=voice.lines.map(l=>({speaker:l.speaker,...measureAudioLag(reference,encoded,l.startFrame*perFrame,l.endFrame*perFrame)}));
const report={schemaVersion:1,scope:'DIALOGUE_TECHNICAL_ONLY',publicationApproved:false,videoSHA256:evidence.source.videoSHA256,script,tracks,alignment,thresholds:SYNC_PROFILE,diagnosticsPassed:alignment.every(a=>a.passed),listeningReview:'pending'};
writeFileSync('out/v2-dialogue-review.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report));
if(!report.diagnosticsPassed)process.exitCode=1;
