import test from 'node:test';
import assert from 'node:assert/strict';
import {handMorph,handTransition,handState,thumbEdge} from '../src/characters/dima-hand-morph.mjs';
test('morph is continuous, keeps wrist fixed and thumb at outer edge',()=>{
  let prior;
  for(let f=0;f<90;f+=.125){
    const g=handMorph(f),p=g.points;
    assert.equal(p.length,24);
    assert.deepEqual(p[0],[17,3]);
    assert.deepEqual(p[1],[27,1,36,3]);
    assert.deepEqual(p[2],[36,14]);
    assert.ok(p[4][0]>36&&p[5][0]>36&&p[5][2]>36);
    assert.ok(g.outline.endsWith('Z'));
    assert.ok(p.every(a=>a.every((v,i)=>Number.isFinite(v)&&v>=0&&v<=(i%2?61:54))));
    if(prior)for(let i=0;i<p.length;i++)for(let j=0;j<p[i].length;j++)assert.ok(Math.abs(p[i][j]-prior[i][j])<1,'morph jump');
    prior=p;
  }
  assert.deepEqual(handMorph(0),handMorph(89));
  assert.notEqual(handMorph(0).outline,handMorph(23).outline);
  assert.notEqual(handMorph(23).outline,handMorph(51).outline);
  assert.notEqual(handMorph(47).outline,handMorph(48).outline);
  for(const [f,pose] of [[0,'relaxed'],[24,'open'],[52,'fist'],[70,'relaxed']])assert.equal(handTransition(f).from,pose);
  assert.throws(()=>handMorph(NaN));
});

test('all four hand tracks preserve wrist, handedness and continuous geometry',()=>{
 for(const view of ['front','side'])for(const bone of ['leftHand','rightHand']){
  let prior;let min=1,max=0;
  for(let f=0;f<90;f+=.125){
   const g=handMorph(f,view,bone),state=handState(view,bone,f);
   assert.ok(state.t>=0&&state.t<=1);
   assert.equal(g.edge,view==='front'&&bone==='leftHand'?'left':'right');
   assert.equal(g.edge,thumbEdge(view,bone));
   assert.deepEqual(g.points.slice(0,3),[[17,3],[27,1,36,3],[36,14]]);
   assert.ok(g.points[4][0]>36);
   assert.ok(g.points.every(p=>p.every((v,i)=>Number.isFinite(v)&&v>=0&&v<=(i%2?61:54))));
   assert.ok(g.thumbPad.endsWith('Z')&&!/NaN|Infinity/.test(g.knuckles));
   if(prior)for(let i=0;i<g.points.length;i++)for(let j=0;j<g.points[i].length;j++)assert.ok(Math.abs(g.points[i][j]-prior[i][j])<1);
   prior=g.points;min=Math.min(min,state.t);max=Math.max(max,state.t);
  }
  assert.ok(max-min>.2);
  if(view==='side')assert.deepEqual(handMorph(0,view,bone),handMorph(45,view,bone));
 }
 assert.throws(()=>handState('bad','leftHand',0));
 assert.throws(()=>handState('front','bad',0));
});
