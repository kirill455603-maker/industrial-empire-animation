import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {compileReviewFrames} from '../src/v2/library/timeline.mjs';
const [input,output]=process.argv.slice(2);
const bytes=readFileSync(input);
if(createHash('sha256').update(bytes).digest('hex')!=='eda032d590a0fb8a9aa0918cb1244c9984b72746d7e41119571e702107a1208d')throw Error('Unpinned timeline');
const t=JSON.parse(bytes);
if(t.status!=='REVIEW_PENDING'||t.publicationApproved!==false||t.fps!==30||t.frames!==1800)throw Error('Invalid review timeline');
const cap=JSON.parse(readFileSync(new URL('../src/v2/library/warehouse-caption-cues.json',import.meta.url)));
if(cap.status!=='REVIEW_PENDING'||cap.publicationApproved!==false||cap.lines.length!==2)throw Error('Invalid caption evidence');
const lines=t.lines.filter(l=>l.scene==='warehouse').map(l=>{
 const row=cap.lines.find(c=>c.index===l.index);
 if(!row||row.gridSHA256!==l.gridSHA256)throw Error('Caption source mismatch');
 return {...l,captionWindows:row.captionWindows};
});
const frames=compileReviewFrames({startFrame:150,endFrame:390,actors:['viktor','semenych'],
 shots:t.shots.filter(s=>s.startFrame>=150&&s.endFrame<=390),
 lines,actions:[{id:'lid',startFrame:372,endFrame:385}]});
if(frames.length!==240||frames[180].sourceFrame!==330||frames[180].speaker!=='semenych'||
 frames[235].actions.lid!==1||frames[239].sourceFrame!==389||frames[90].caption!==''||frames[140].caption!==''||frames[141].caption!=='Но не для вас.'||frames[180].caption!=='')throw Error('Warehouse clock mismatch');
writeFileSync(output,JSON.stringify({frames})+'\n');
console.log('Compiled exact warehouse clock, 240 frames');
