import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {compileReviewFrames} from '../src/v2/library/timeline.mjs';
const [input,output]=process.argv.slice(2);
const bytes=readFileSync(input);
if(createHash('sha256').update(bytes).digest('hex')!=='eda032d590a0fb8a9aa0918cb1244c9984b72746d7e41119571e702107a1208d')throw Error('Unpinned timeline');
const t=JSON.parse(bytes);
if(t.status!=='REVIEW_PENDING'||t.publicationApproved!==false||t.fps!==30||t.frames!==1800)throw Error('Invalid review timeline');
const frames=compileReviewFrames({startFrame:150,endFrame:390,actors:['viktor','semenych'],
 shots:t.shots.filter(s=>s.startFrame>=150&&s.endFrame<=390),
 lines:t.lines.filter(l=>l.scene==='warehouse'),actions:[{id:'lid',startFrame:372,endFrame:385}]});
if(frames.length!==240||frames[180].sourceFrame!==330||frames[180].speaker!=='semenych'||
 frames[235].actions.lid!==1||frames[239].sourceFrame!==389)throw Error('Warehouse clock mismatch');
writeFileSync(output,JSON.stringify({frames})+'\n');
console.log('Compiled exact warehouse clock, 240 frames');
