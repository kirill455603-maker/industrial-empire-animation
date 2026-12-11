import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
const [baseline,candidate]=process.argv.slice(2);
if(!baseline||!candidate)throw Error('Usage: compare-regression.mjs BASELINE_DIR CANDIDATE_DIR');
const run=(cmd,args)=>execFileSync(cmd,args,{encoding:'utf8',maxBuffer:16*1024*1024});
const sha=file=>createHash('sha256').update(readFileSync(file)).digest('hex');
function inspect(file){
 const meta=JSON.parse(run('ffprobe',['-v','error','-show_streams','-of','json',file]));
 const v=meta.streams.find(s=>s.codec_type==='video'),a=meta.streams.find(s=>s.codec_type==='audio');
 if(!v||!a)throw Error('Missing media stream: '+file);
 const frames=run('ffmpeg',['-v','error','-xerror','-i',file,'-map','0:v:0','-an','-pix_fmt','yuv420p','-f','framemd5','-']).split('\n').filter(l=>l.trim()&&!l.startsWith('#')).map(l=>l.split(',').map(x=>x.trim()).slice(2));
 const audio=run('ffmpeg',['-v','error','-xerror','-i',file,'-map','0:a:0','-vn','-c:a','pcm_s16le','-f','hash','-hash','sha256','-']).trim();
 return {sha256:sha(file),frames,audio,profile:{width:v.width,height:v.height,fps:v.avg_frame_rate,sampleRate:a.sample_rate,channels:a.channels}};
}
const report=[];
for(const name of ['dima.mp4','petrovich-rig.mp4']){
 const b=inspect(join(baseline,name)),c=inspect(join(candidate,name));
 const differences=[];
 for(let i=0;i<Math.max(b.frames.length,c.frames.length);i++)if(JSON.stringify(b.frames[i])!==JSON.stringify(c.frames[i]))differences.push(i);
 const sameProfile=JSON.stringify(b.profile)===JSON.stringify(c.profile);
 const exact=b.sha256===c.sha256,sameAudio=b.audio===c.audio;
 report.push({name,baselineSha256:b.sha256,candidateSha256:c.sha256,baselineFrames:b.frames.length,candidateFrames:c.frames.length,differentFrames:differences,sameAudio,sameProfile,classification:exact?'BYTE_IDENTICAL':!differences.length&&sameAudio&&sameProfile?'DECODED_IDENTICAL':'DECODED_DIFFERENCES'});
}
mkdirSync('out/regression',{recursive:true});writeFileSync('out/regression/media-comparison.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));
if(report.some(r=>r.classification==='DECODED_DIFFERENCES'))process.exitCode=1;
