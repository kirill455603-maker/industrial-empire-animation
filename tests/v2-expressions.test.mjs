import test from 'node:test';
import assert from 'node:assert/strict';
import {EXPRESSION_IDS,expressionFor} from '../src/v2/expression-model.mjs';
test('each V2 character has five distinct expressions, with finite eye and pupil geometry',()=>{
 assert.deepEqual(EXPRESSION_IDS,['neutral','confidence','surprise','annoyed','confused']);
 for(const id of ['dima','petrovich']){
  const rows=EXPRESSION_IDS.map(e=>expressionFor(id,e));
  for(const field of ['mouth','leftBrow','rightBrow'])assert.equal(new Set(rows.map(r=>r[field])).size,5);
  for(const r of rows){assert.ok(r.eyeHeight>=10&&r.eyeHeight<=42);assert.ok(Math.abs(r.pupilY)+Math.min(14,r.eyeHeight-4)<=r.eyeHeight);assert.ok(!r.teeth||r.mouthFill);}
  assert.ok(rows[2].eyeHeight>rows[0].eyeHeight);assert.ok(rows[3].eyeHeight<rows[0].eyeHeight);
 }
 assert.throws(()=>expressionFor('unknown','neutral'));assert.throws(()=>expressionFor('dima','unknown'));
});
test('expression lookup is deterministic, retains individual eye proportions and returns independent values',()=>{
 const first=expressionFor('dima','neutral');first.eyeHeight=0;assert.equal(expressionFor('dima','neutral').eyeHeight,24);
 assert.ok(expressionFor('petrovich','neutral').eyeHeight<expressionFor('dima','neutral').eyeHeight);
 assert.equal(expressionFor('petrovich','surprise').eyeHeight,expressionFor('dima','surprise').eyeHeight);
});

test('both pupils remain inside the inset eye ellipse for every authored expression',()=>{
 for(const character of ['dima','petrovich'])for(const id of EXPRESSION_IDS){
  const e=expressionFor(character,id);
  assert.ok(e.pupilWidth>0&&e.pupilHeight>=2,character+' '+id+' pupil size');
  const bound=((Math.abs(e.pupilX)+e.pupilWidth)/28)**2+((Math.abs(e.pupilY)+e.pupilHeight)/(e.eyeHeight-4))**2;
  assert.ok(bound<=1+1e-10,character+' '+id+' pupil outside inset eye: '+bound);
 }
});
