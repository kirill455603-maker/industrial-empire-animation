import lock from './piper-voices.lock.json' with {type:'json'};
import credits from './voice-credits.json' with {type:'json'};
const hash=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v);
const keysEqual=(a,b)=>a&&typeof a==='object'&&Object.keys(a).sort().join(',')===Object.keys(b).sort().join(',');
export function compileVoiceCredits(voiceReport,mixReport,evidence,cardHashes,manifest=credits){
 if(manifest.schemaVersion!==1||manifest.publicationApproved!==false||lock.publicationApproved!==false||
 !keysEqual(manifest.voices,lock.voices)||!keysEqual(voiceReport?.provenance,lock.voices)||
 !keysEqual(mixReport?.voiceProvenance,lock.voices)||!keysEqual(cardHashes,lock.voices))throw new Error('Invalid review-only voice inventory');
 if(voiceReport.publicationApproved!==false||mixReport.publicationApproved!==false||evidence?.publicationApproved!==false||
 voiceReport.engine!=='piper-tts '+lock.version||!hash(evidence?.source?.videoSHA256)||!hash(voiceReport.sha256)||!hash(mixReport.mixSHA256)||mixReport.dialogueSHA256!==voiceReport.sha256)throw new Error('Invalid voice or media evidence');
 const entries=[];
 for(const [actor,pinned] of Object.entries(lock.voices)){
  const c=manifest.voices[actor],v=voiceReport.provenance[actor],m=mixReport.voiceProvenance[actor];
  for(const key of ['voice','base','modelSHA256','configSHA256','cardSHA256']){
   if(v[key]!==pinned[key]||m[key]!==pinned[key])throw new Error('Voice provenance drift '+actor+' '+key);
  }
  if(v.revision!==lock.revision||m.revision!==lock.revision||cardHashes[actor]!==pinned.cardSHA256||c.voice!==pinned.voice||c.base!==pinned.base)throw new Error('Voice revision mismatch '+actor);
  if(c.datasetLicense!=='CC0-1.0'||c.datasetURL!=='https://github.com/OHF-Voice/voice-datasets')throw new Error('Unreviewed source '+actor);
  if(actor==='dima'&&(c.baseLicense!=='CC-BY-4.0'||c.attributionRequired!==true||c.baseURL!=='https://www.openslr.org/109/'||c.licenseURL!=='https://creativecommons.org/licenses/by/4.0/'||!c.baseDataset?.trim()||!c.baseReader?.trim()))throw new Error('Missing Hi-Fi TTS attribution');
  if(actor==='petrovich'&&(c.baseLicense!=='CC0-1.0'||c.attributionRequired!==false||c.baseURL!=='https://github.com/r-dh/dutch-vl-tts'||c.licenseURL!=='https://creativecommons.org/publicdomain/zero/1.0/'||!c.baseDataset?.trim()))throw new Error('Invalid RDH provenance');
  entries.push({actor,...c,revision:lock.revision,cardSHA256:pinned.cardSHA256});
 }
 const text=['Voice credits — REVIEW ONLY / НЕ ДЛЯ ПУБЛИКАЦИИ','Synthetic speech: Piper '+lock.version+'.',...entries.map(c=>[c.actor+': '+c.voice,c.baseDataset+(c.baseReader?' — '+c.baseReader:''),c.baseURL,c.baseLicense+' — '+c.licenseURL,'Russian fine-tuning dataset: '+c.datasetURL+' ('+c.datasetLicense+')','Synthesized dialogue; base model fine-tuned, speech timing and mix edited for this scene.'].join('\n')),'License information: '+manifest.policySource, 'Model chain: '+manifest.chainSource,...manifest.limitations].join('\n\n')+'\n';
 return {schemaVersion:1,publicationApproved:false,rightsReview:'pending',scope:'REVIEW_CREDITS_ONLY',videoSHA256:evidence.source.videoSHA256,dialogueSHA256:voiceReport.sha256,mixSHA256:mixReport.mixSHA256,entries,text};
}
