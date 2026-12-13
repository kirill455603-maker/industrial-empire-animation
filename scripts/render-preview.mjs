import {execFileSync} from 'node:child_process';
import {mkdirSync,mkdtempSync,readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {buildDependencyIndex,selectPreview,parseNameStatus,previewArgs,BATCH_IDS} from './select-preview.mjs';
const git=(...args)=>execFileSync('git',args,{encoding:'utf8',maxBuffer:16*1024*1024,stdio:['ignore','pipe','pipe']});
const json=path=>JSON.parse(readFileSync(path,'utf8'));
let base='',planOnly=false;
for(let i=2;i<process.argv.length;i++){
 const arg=process.argv[i];if(arg==='--plan')planOnly=true;else if(arg==='--base'&&i+1<process.argv.length)base=process.argv[++i];else throw Error('Usage: render-preview.mjs [--base COMMIT_SHA] [--plan]');
}
const commit=git('rev-parse','HEAD').trim(),clean=git('status','--porcelain','--untracked-files=all').trim()==='';
let selection=selectPreview(null,null);
try{
 if(!clean)throw Error('Dirty worktree');
 if(!/^[a-f0-9]{40}$/.test(base))throw Error('Missing or invalid base SHA');
 git('merge-base','--is-ancestor',base,commit);
 const index=buildDependencyIndex(json('src/characters/dima-manifest.json'),json('src/characters/petrovich-manifest.json'),json('src/characters/dima-hand-poses.json'),BATCH_IDS.map(id=>json('src/characters/'+id+'-manifest.json')));
 selection=selectPreview(parseNameStatus(git('diff','--name-status','-z','--no-renames',base,commit,'--')),index);
}catch(e){selection={...selection,reason:'Full fallback: '+e.message.split('\n')[0]};}
const report={schemaVersion:1,kind:'DRAFT_NOT_READY',commit,base:/^[a-f0-9]{40}$/.test(base)?base:null,...selection,profile:{width:540,height:960,fps:15},results:[],status:'planned'};
if(planOnly){console.log(JSON.stringify(report,null,2));process.exit(0);}
if(!clean)throw Error('Commit or discard changes before a reproducible preview');
mkdirSync('out/preview',{recursive:true});const dir=mkdtempSync('out/preview/'+commit.slice(0,12)+'-');
const start=Date.now();
function run(command,args,capture=false){
 const seconds=Math.floor((900000-(Date.now()-start))/1000)-5;if(seconds<1)throw Error('Preview budget exhausted');
 return execFileSync('timeout',['--kill-after=5s',String(seconds),command,...args],{encoding:'utf8',stdio:capture?['ignore','pipe','inherit']:'inherit',maxBuffer:16*1024*1024});
}
function verify(file,still){
 if(still){const b=readFileSync(file);if(b.length<24||b.subarray(0,8).toString('hex')!=='89504e470d0a1a0a'||b.readUInt32BE(16)!==540||b.readUInt32BE(20)!==960)throw Error('Invalid preview PNG: '+file);run('ffmpeg',['-v','error','-xerror','-i',file,'-f','null','-']);}
 else{const data=JSON.parse(run('ffprobe',['-v','error','-count_frames','-show_streams','-show_format','-of','json',file],true));const v=data.streams.find(s=>s.codec_type==='video'),a=data.streams.find(s=>s.codec_type==='audio');if(!v||v.codec_name!=='h264'||v.width!==540||v.height!==960||v.avg_frame_rate!=='15/1'||Number(v.nb_read_frames)!==90||!Number.isFinite(Number(data.format.duration))||Math.abs(Number(data.format.duration)-6)>.15||a?.codec_name!=='aac')throw Error('Invalid draft video profile: '+file);run('ffmpeg',['-v','error','-xerror','-i',file,'-f','null','-']);}
 return createHash('sha256').update(readFileSync(file)).digest('hex');
}
try{
 for(const target of report.targets){const t=Date.now(),still=target.endsWith('Sheet'),file=dir+'/'+target+(still?'.png':'.mp4');run('npx',previewArgs(target,dir));const sha256=verify(file,still);report.results.push({target,file,sha256,elapsedSeconds:(Date.now()-t)/1000});}
 report.status='success';
}catch(e){report.status='failed';report.error=e.message.split('\n')[0];process.exitCode=1;}
finally{report.elapsedSeconds=(Date.now()-start)/1000;writeFileSync(dir+'/report.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));}
