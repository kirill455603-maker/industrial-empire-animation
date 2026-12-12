import {createHash} from 'node:crypto';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {compileReviewPackage} from '../src/v2/review-package.mjs';
const out='out',target=join(out,'v2-review-package');
const read=p=>JSON.parse(readFileSync(join(out,p),'utf8'));
const digest=b=>createHash('sha256').update(b).digest('hex');
const evidence=read('v2-review-evidence/evidence.json'),dialogue=read('v2-dialogue-review.json'),credits=read('v2-voice-credits.json'),props=read('v2-scene-props.json');
const {metadata,srt,cover}=compileReviewPackage(evidence,dialogue,credits,props);
const assets=new Map();
function put(name,data,expected){
 if(assets.has(name))throw new Error('Duplicate package file '+name);
 const sha256=digest(data);
 if(expected&&sha256!==expected)throw new Error('Package hash mismatch '+name);
 assets.set(name,{data,sha256});
}
function copy(src,dest=src,expected){put(dest,readFileSync(join(out,src)),expected);}
copy('v2-scene-review.mp4','scene.mp4',metadata.source.videoSHA256);
copy('v2-review-evidence/'+cover.file,'cover-candidate.png',cover.sha256);
copy('v2-review-evidence/evidence.json','evidence/evidence.json');
for(const image of evidence.images)copy('v2-review-evidence/'+image.file,'evidence/'+image.file,image.sha256);
copy('v2-dialogue-review.json','evidence/dialogue-review.json');
copy('v2-voice-credits.json','voice-credits.json');
const creditsBytes=readFileSync(join(out,'v2-voice-credits.txt'));
if(creditsBytes.toString('utf8')!==credits.text)throw new Error('Credits text mismatch');
put('voice-credits.txt',creditsBytes);
copy('v2-scene-props.json','source/scene-props.json');
copy('v2-piper-voice-report.json','source/voice-report.json');
copy('v2-scene-mix-report.json','source/mix-report.json');
copy('v2-piper-dialogue.wav','source/dialogue.wav',credits.dialogueSHA256);
copy('v2-scene-mix.wav','source/mix.wav',credits.mixSHA256);
for(const [src,dest] of [['src/v2/style-probe.json','source/scenario.json'],['src/v2/piper-voices.lock.json','source/piper-voices.lock.json']])put(dest,readFileSync(src));
for(const actor of ['dima','petrovich']){
 const entry=credits.entries.find(x=>x.actor===actor);
 if(!entry)throw new Error('Missing credit actor '+actor);
 copy('v2-piper-'+actor+'-MODEL_CARD.txt','source/'+actor+'-MODEL_CARD.txt',entry.cardSHA256);
}
put('captions.srt',Buffer.from(srt,'utf8'));
put('README.txt',Buffer.from('ТОЛЬКО ДЛЯ ПРИЁМКИ СТИЛЯ. НЕ ПУБЛИКОВАТЬ.\nОбложка — контрольный кадр, не утверждённый дизайн.\nОписание и хештеги — черновые.\nФинальная заставка/CTA отсутствуют.\nПрава на голосовые модели и субъективная оценка звука не закрыты.\nСм. manifest.json и evidence/.\n','utf8'));
const manifest={...metadata,files:[...assets].map(([file,{data,sha256}])=>({file,bytes:data.length,sha256}))};
mkdirSync(target);
for(const [file,{data}] of assets){const p=join(target,file);mkdirSync(dirname(p),{recursive:true});writeFileSync(p,data,{flag:'wx'});}
writeFileSync(join(target,'manifest.json'),JSON.stringify(manifest,null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify({scope:manifest.scope,publicationApproved:false,files:manifest.files.length,videoSHA256:manifest.source.videoSHA256}));
