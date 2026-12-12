import spec from './style-probe.json' with {type:'json'};
import {compileCaptions} from './captions.mjs';
import {reviewFrames} from './review-evidence.mjs';
const hash=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v);
function timestamp(frame){
 const ms=Math.round(frame*1000/spec.fps);
 const pad=(v,n)=>String(v).padStart(n,'0');
 return pad(Math.floor(ms/3600000),2)+':'+pad(Math.floor(ms/60000)%60,2)+':'+pad(Math.floor(ms/1000)%60,2)+','+pad(ms%1000,3);
}
export function compileReviewPackage(evidence,dialogue,credits,props){
 const id=evidence?.source;
 if(!id||!hash(id.videoSHA256)||!/^[a-f0-9]{40}$/.test(id.sourceCommit??'')||!/^[a-f0-9]{40}$/.test(id.checkoutCommit??'')||!Number.isSafeInteger(id.runId)||id.runId<=0)throw new Error('Invalid source identity');
 if(evidence.scope!=='TECHNICAL_EVIDENCE_ONLY'||evidence.publicationApproved!==false||evidence.decoded!==true||evidence.technicalChecksPassed!==true||evidence.temporal?.diagnosticsPassed!==true)throw new Error('Technical evidence not passed');
 if(dialogue?.scope!=='DIALOGUE_TECHNICAL_ONLY'||dialogue.publicationApproved!==false||dialogue.videoSHA256!==id.videoSHA256||dialogue.diagnosticsPassed!==true||dialogue.tracks?.trackChecksPassed!==true||dialogue.script?.structuralChecksPassed!==true)throw new Error('Dialogue evidence mismatch');
 if(credits?.scope!=='REVIEW_CREDITS_ONLY'||credits.publicationApproved!==false||credits.videoSHA256!==id.videoSHA256||credits.rightsReview!=='pending'||!hash(credits.dialogueSHA256)||!hash(credits.mixSHA256)||!credits.text?.trim())throw new Error('Voice credits mismatch');
 const frames=reviewFrames();
 if(!Array.isArray(evidence.images)||evidence.images.length!==frames.length||evidence.images.some((x,i)=>x.frame!==frames[i]||x.file!=='frame-'+String(frames[i]).padStart(3,'0')+'.png'||!hash(x.sha256)))throw new Error('Invalid frame inventory');
 const cues=compileCaptions(props?.dialogueLines);
 if(JSON.stringify(cues)!==JSON.stringify(dialogue.tracks.captions))throw new Error('Caption evidence mismatch');
 const srt=cues.map((c,i)=>(i+1)+'\n'+timestamp(c.startFrame)+' --> '+timestamp(c.endFrame)+'\n'+c.text).join('\n\n')+'\n';
 return {metadata:{schemaVersion:1,episodeId:'v2-style-probe-experienced-specialist',title:'Опытный специалист',scope:'STYLE_REVIEW_ONLY',status:'REVIEW_PENDING',publicationApproved:false,source:id,durationSeconds:spec.duration/spec.fps,coverCandidate:{frame:44,file:'cover-candidate.png',approved:false},description:'Дима уверен, что оптимизировал программу. Петрович задаёт один простой вопрос — и всё меняется. Тестовая сцена мультсериала Industrial Empire: Заводские будни.',hashtags:['#IndustrialEmpire','#ЗаводскиеБудни','#Мультсериал','#ПроизводственныйЮмор'],openChecks:['styleApproval','listeningReview','perceptualSync','voiceRights','scriptQualityGate','finalQualityGate','approvedLogoAndCTA','publicationPackage']},srt,cover:evidence.images.find(x=>x.frame===44)};
}
