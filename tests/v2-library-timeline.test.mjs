import test from 'node:test';
import assert from 'node:assert/strict';
import * as timeline from '../src/v2/library/timeline.mjs';
const counts=[88320,46080,103680,72960,51840,72960,71040,53760,74880,26880,61440,51840,99840,72960];
const actors=['viktor','viktor','semenych','viktor','dima','petrovich','mihalych','viktor','alexander','viktor','viktor','anna','viktor','elena'];
const fixture=()=>counts.map((samples,i)=>({index:i+1,actor:actors[i],samples,frames:Array(Math.ceil(samples/800)).fill('rest')}));
const compile=takes=>{assert.equal(typeof timeline.compileTimeline,'function');return timeline.compileTimeline(takes);};
test('approved 60s scene and shot clocks stay fixed, with all speech untrimmed',()=>{
 const p=compile(fixture());
 assert.equal(p.frames,1800);assert.equal(p.sampleRate,24000);
 assert.deepEqual(p.scenes.map(s=>s.endFrame),[150,390,810,1110,1350,1650,1800]);
 assert.deepEqual(p.shots.map(s=>s.endFrame),[60,150,240,330,390,480,600,720,810,900,1020,1110,1200,1290,1350,1470,1560,1650,1800]);
 assert.deepEqual(p.lines.map(l=>l.startFrame),[15,150,240,390,488,600,720,810,900,1020,1110,1200,1350,1480]);
 for(const [i,l] of p.lines.entries())assert.equal(l.endSample-l.startSample,counts[i]);
 assert.equal(p.lines[2].endSample,295680);
 assert.ok(p.lines.every((l,i)=>i===0||l.startSample>=p.lines[i-1].endSample));
 assert.equal(p.publicationApproved,false);
});
test('reject missing, reordered, wrong actor or inconsistent frame count',()=>{
 for(const mutate of [a=>a.pop(),a=>a.reverse(),a=>a[0].actor='anna',a=>a[0].frames.pop()]){const a=fixture();mutate(a);assert.throws(()=>compile(a),/Invalid|Mismatch/);}
});
test('reject an overrun rather than crop, stretch or overlap dialogue',()=>{
 const a=fixture();a[2].samples=120001;a[2].frames=Array(151).fill('rest');assert.throws(()=>compile(a),/Overrun/);
 const b=fixture();b[3].samples=79000;b[3].frames=Array(99).fill('rest');assert.throws(()=>compile(b),/Overrun/);
});
