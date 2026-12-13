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
// Independent stills bypass the H.264 encoder. Hash decoded RGBA, not PNG metadata.
const stills=['dima-front.png','dima-contact.png','dima-swing.png','dima-side.png','dima-hand-sheet.png'];
function stillHash(file){
 return run('ffmpeg',['-v','error','-xerror','-i',file,'-map','0:v:0','-frames:v','1','-pix_fmt','rgba','-f','hash','-hash','sha256','-']).trim();
}
mkdirSync('out/regression',{recursive:true});
function similarity(metric,base,other){
 const path='out/regression/dima-'+metric+'.txt';
 run('ffmpeg',['-v','error','-xerror','-i',base,'-i',other,'-filter_complex','[0:v]settb=AVTB,setpts=PTS-STARTPTS,format=yuv420p[a];[1:v]settb=AVTB,setpts=PTS-STARTPTS,format=yuv420p[b];[a][b]'+metric+'=stats_file='+path+':shortest=1','-an','-f','null','-']);
 const key=metric==='psnr'?'psnr_avg':'All';
 const values=readFileSync(path,'utf8').trim().split('\n').map(line=>{
  const token=line.split(/\s+/).find(t=>t.startsWith(key+':'));
  if(!token)throw Error('Missing '+metric+' statistic');
  const value=token.slice(key.length+1);
  return value==='inf'?Infinity:Number(value);
 });
 if(values.length!==180||values.some(v=>Number.isNaN(v)))throw Error('Unexpected '+metric+' frame statistics');
 const finite=values.filter(Number.isFinite);
 return {frames:values.length,exact:values.length-finite.length,minimum:finite.length?Math.min(...finite):'inf',minimumFrame:finite.length?values.indexOf(Math.min(...finite)):null,meanFinite:finite.length?finite.reduce((a,b)=>a+b,0)/finite.length:'inf'};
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
const stillComparison=stills.map(name=>{const b=stillHash(join(baseline,name)),c=stillHash(join(candidate,name));return {name,baseline:b,candidate:c,decodedIdentical:b===c};});
const detail={stills:stillComparison,psnr:similarity('psnr',join(baseline,'dima.mp4'),join(candidate,'dima.mp4')),ssim:similarity('ssim',join(baseline,'dima.mp4'),join(candidate,'dima.mp4'))};
writeFileSync('out/regression/dima-detail.json',JSON.stringify(detail,null,2)+'\n');
console.log(JSON.stringify(detail,null,2));
if(report.some(r=>r.classification==='DECODED_DIFFERENCES')||stillComparison.some(r=>!r.decodedIdentical))process.exitCode=1;
