import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {inspectProfile,reviewFrames} from '../src/v2/review-evidence.mjs';
import {inspectTemporal,TEMPORAL_PROFILE} from '../src/v2/temporal-review.mjs';

const file=process.argv[2]??'out/v2-scene-review.mp4';
const output=process.argv[3]??'out/v2-review-evidence';
const sourceCommit=process.env.PR_HEAD_SHA;
const checkoutCommit=process.env.GITHUB_SHA;
const runId=Number(process.env.GITHUB_RUN_ID);
if(!/^[a-f0-9]{40}$/.test(sourceCommit??'')||!/^[a-f0-9]{40}$/.test(checkoutCommit??'')||!Number.isSafeInteger(runId)||runId<=0)throw new Error('Missing CI identity');
const run=(exe,args)=>execFileSync(exe,args,{encoding:'utf8',timeout:120000,maxBuffer:8*1024*1024,stdio:['ignore','pipe','pipe']});
const hash=path=>createHash('sha256').update(readFileSync(path)).digest('hex');
const videoSHA256=hash(file);
const profile=JSON.parse(run('ffprobe',['-v','error','-show_streams','-show_format','-of','json',file]));
// Verify the exact encoded file, not just the input WAV.
run('ffmpeg',['-v','error','-xerror','-i',file,'-f','null','-']);
// loudnorm emits its measurements to stderr even when successful.
const {spawnSync}=await import('node:child_process');
const loud=spawnSync('ffmpeg',['-hide_banner','-nostats','-i',file,'-vn','-af','loudnorm=I=-14:TP=-1.5:LRA=7:print_format=json','-f','null','-'],{encoding:'utf8',timeout:120000,maxBuffer:8*1024*1024});
if(loud.error||loud.status!==0)throw new Error('Loudness measurement failed');
const match=loud.stderr.match(/\{[^{}]*"input_i"[^{}]*\}/g);
if(!match?.length)throw new Error('No loudness measurement');
const result=inspectProfile(profile,JSON.parse(match.at(-1)));
mkdirSync(output,{recursive:true});
const frames=reviewFrames();
const images=[];
for(const frame of frames){
 const name='frame-'+String(frame).padStart(3,'0')+'.png',path=join(output,name);
 run('ffmpeg',['-v','error','-y','-i',file,'-vf','select=eq(n\\,'+frame+')','-frames:v','1',path]);
 images.push({frame,file:name,sha256:hash(path)});
}
const decoded=execFileSync('ffmpeg',['-v','error','-i',file,'-vf','scale='+TEMPORAL_PROFILE.width+':'+TEMPORAL_PROFILE.height+':flags=area,format=gray','-fps_mode','passthrough','-f','rawvideo','-pix_fmt','gray','-'],{timeout:120000,maxBuffer:32*1024*1024,stdio:['ignore','pipe','pipe']});
const temporal=inspectTemporal(decoded);
if(hash(file)!==videoSHA256)throw new Error('Video changed during evidence collection');
const evidence={schemaVersion:1,scope:'TECHNICAL_EVIDENCE_ONLY',publicationApproved:false,source:{sourceCommit,checkoutCommit,runId,videoSHA256},decoded:true,...result,temporal,images,visualReview:'pending',listeningReview:'pending',rightsReview:'pending'};
writeFileSync(join(output,'evidence.json'),JSON.stringify(evidence,null,2)+'\n');
console.log(JSON.stringify({videoSHA256,frames:images.length,...result,temporal}));
if(!result.technicalChecksPassed||!temporal.diagnosticsPassed)process.exitCode=1;
