import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validateWorkshop,workshopPlan} from '../src/v2/workshop-layout.mjs';
const read=()=>JSON.parse(readFileSync(new URL('../src/v2/workshop-layout.json',import.meta.url),'utf8'));
test('workshop is a bounded layered scene with stationary equipment and reusable prop anchors',()=>{
 assert.equal(validateWorkshop(),true);
 const plan=workshopPlan();
 assert.deepEqual(plan.map(a=>a.plane),['background','midground','foreground','foreground','foreground']);
 assert.equal(plan.find(a=>a.id==='lathe-16k20').state,'idle');
 plan[0].x=100;assert.equal(workshopPlan()[0].x,0);
});
test('invalid equipment, duplicate IDs, missing assets and off-canvas geometry are rejected',()=>{
 for(const mutate of [s=>s.assets[1].state='running',s=>s.assets[1].x=-1,s=>s.assets[2].id=s.assets[0].id,s=>s.assets.pop(),s=>s.anchors.drawing=[-1,0],s=>s.assets[1].width=Infinity]){
  const s=read();mutate(s);assert.throws(()=>validateWorkshop(s));
 }
});
