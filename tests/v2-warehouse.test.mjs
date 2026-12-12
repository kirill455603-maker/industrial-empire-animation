import test from 'node:test';
import assert from 'node:assert/strict';
import story from '../src/v2/warehouse.json' with {type:'json'};
import {warehouseAt} from '../src/v2/warehouse.mjs';

test('each landing adds exactly one gear and the plan appears only at capacity',()=>{
  let count=97;
  for(let f=0;f<story.frames;f++){
    if(story.arrivals.includes(f)) count++;
    const state=warehouseAt(f);
    assert.equal(state.count,count);
    assert.equal(state.full,count===100);
    if(state.full) assert.equal(state.fall,null);
    else assert.ok(state.fall>=0 && state.fall<1);
  }
  for(const f of [-1,464,1.1,NaN]) assert.throws(()=>warehouseAt(f));
});

test('both inserts stay outside speech and the stamp precedes the reaction',()=>{
  for(let f=0;f<464;f++){
    const {shot,stamped}=warehouseAt(f);
    assert.equal(shot,f<90?'warehouse':f>=240&&f<322?'order':'actors');
    assert.equal(stamped,f>=278&&f<322);
  }
});
