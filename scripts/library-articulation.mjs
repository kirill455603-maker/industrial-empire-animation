// Build review-only frame tracks from the exact CI128 MFA artifact.
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join,dirname} from 'node:path';
import {compileTrack} from '../src/v2/library/speech.mjs';
import pin from '../src/v2/library/alignment-lock.json' with {type:'json'};
const sha=data=>createHash('sha256').update(data).digest('hex');
const [source,output]=process.argv.slice(2);
if(!source||!output)throw Error('Usage: library-articulation.mjs SOURCE OUTPUT');
const reportBytes=readFileSync(join(source,'report.json'));
const lockBytes=readFileSync(join(source,'voice-lock.json'));
if(sha(reportBytes)!==pin.reportSHA256||sha(lockBytes)!==pin.selectionSHA256)throw Error('Unpinned alignment input');
const report=JSON.parse(reportBytes),lock=JSON.parse(lockBytes);
if(pin.publicationApproved!==false||report.publicationApproved!==false||lock.publicationApproved!==false||report.qualityReview!=='pending'||report.status!=='TECHNICAL_ALIGNMENT_CANDIDATE'||report.selectionSHA256!==pin.selectionSHA256||lock.takes.length!==14||report.takes.length!==14)throw Error('Invalid candidate metadata');
const takes=lock.takes.map((take,i)=>{
 const t=report.takes[i],stem=String(i+1).padStart(2,'0')+'-'+take.actor;
 if(!/^[a-z]+$/.test(take.actor)||take.file!==stem+'.wav'||take.index!==i+1||t.index!==take.index||t.actor!==take.actor||t.sourceSHA256!==take.sha256||t.durationSeconds!==take.samples/24000)throw Error('Take mismatch');
 if(sha(readFileSync(join(source,'corpus',take.actor,take.file)))!==take.sha256||sha(readFileSync(join(source,'textgrids',take.actor,stem+'.TextGrid')))!==t.textGridSHA256)throw Error('Source hash mismatch');
 return {index:take.index,actor:take.actor,text:take.text,samples:take.samples,sourceSHA256:take.sha256,textGridSHA256:t.textGridSHA256,...compileTrack(t.phones,take.samples)};
});
mkdirSync(dirname(output),{recursive:true});
writeFileSync(output,JSON.stringify({schemaVersion:1,status:'REVIEW_PENDING',qualityReview:'pending',publicationApproved:false,source:pin,fps:30,sampleRate:24000,takes},null,2)+'\n');
console.log('Compiled '+takes.length+' candidate tracks; '+takes.reduce((n,t)=>n+t.frames.length,0)+' relative frames; '+takes.reduce((n,t)=>n+t.unrepresented.length,0)+' unrepresented phone intervals.');
