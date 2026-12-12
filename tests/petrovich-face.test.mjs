import test from 'node:test';
import assert from 'node:assert/strict';
import {facePose,eyeGeometry,mouthGeometry} from '../src/characters/petrovich-face.mjs';
const values=p=>[p.open,p.sarcasm,p.gazeX,p.gazeY,...Object.values(p.mouth)];
test('eyes close completely in both views without pupil leakage or discontinuous tracks',()=>{
 for(const view of ['front','side']){
  assert.equal(facePose(view,20).open,0);assert.equal(facePose(view,69).open,0);
  assert.equal(facePose(view,0).open,1);assert.equal(facePose(view,89).open,1);
  const closed=eyeGeometry(view==='front'?140:225,view,facePose(view,20));assert.equal(closed.top,closed.bottom);
  let previous;
  for(let f=0;f<=89;f+=.125){const p=facePose(view,f);const v=values(p);assert.ok(v.every(Number.isFinite));assert.ok(p.open>=0&&p.open<=1&&Math.abs(p.gazeX)<=4);if(previous)v.forEach((x,i)=>assert.ok(Math.abs(x-previous[i])<2));previous=v;}
 }
});
test('front expresses restrained sarcasm and eight demonstrative mouth shapes; profile remains at rest',()=>{
 const neutral=facePose('front',0),end=facePose('front',89);
 assert.deepEqual(neutral.mouth,end.mouth);assert.equal(neutral.sarcasm,0);assert.equal(end.sarcasm,0);
 assert.ok(facePose('front',40).sarcasm>.9);
 assert.equal(new Set(Array.from({length:8},(_,i)=>JSON.stringify(facePose('front',i*11+5).mouth))).size,8);
 for(let f=0;f<=89;f++){const p=facePose('side',f);assert.deepEqual(p.mouth,facePose('side',0).mouth);assert.equal(p.sarcasm,0);for(const view of ['front','side']){const g=mouthGeometry(view,facePose(view,f));assert.match(g.path,/^M.* Z$/);assert.ok(!/NaN|Infinity/.test(g.path));}}
});
