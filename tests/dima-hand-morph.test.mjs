import test from 'node:test';
import assert from 'node:assert/strict';
import {handMorph,handTransition} from '../src/characters/dima-hand-morph.mjs';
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
