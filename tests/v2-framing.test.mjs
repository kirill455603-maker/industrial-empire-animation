import test from 'node:test';
import assert from 'node:assert/strict';
import {frameActors,actorBounds,SAFE_X} from '../src/v2/framing.mjs';
import {samplePerformance} from '../src/v2/performance.mjs';
import spec from '../src/v2/style-probe.json' with {type:'json'};
import workshop from '../src/v2/workshop-layout.json' with {type:'json'};

test('all visible actors keep their authored outlines inside horizontal safe margins',()=>{
 for(let f=0;f<spec.duration;f++){
  const p=samplePerformance(f),placements=frameActors(f);
  assert.deepEqual(placements.map(a=>a.actor),p.shot==='two'?['dima','petrovich']:p.shot==='petrovich'?['petrovich']:['dima']);
  for(const a of placements){
   const b=actorBounds(a.actor,p.actors[a.actor]);
   assert.ok(a.x+b.minX*a.scale>=SAFE_X-1e-8,'left '+f+' '+a.actor);
   assert.ok(a.x+b.maxX*a.scale<=spec.width-SAFE_X+1e-8,'right '+f+' '+a.actor);
   assert.ok(a.y+b.minY*a.scale>=235,'top '+f);
  }
 }
});
test('dialogue shot fit is fixed and aligns the torso behind the bench; reaction zoom is preserved',()=>{
 const bench=workshop.assets.find(a=>a.id==='workbench').y;
 for(const beat of spec.beats){
  const first=frameActors(beat.start);
  for(let f=beat.start;f<beat.end;f++){
   const current=frameActors(f);
   if(samplePerformance(f).shot!=='reaction'){
    assert.deepEqual(current,first);
    for(const a of current)assert.ok(a.y+650*a.scale>bench+25);
   }else{
    assert.ok(current[0].scale>=first[0].scale);
    assert.ok(current[0].scale<2.04);
   }
  }
 }
 assert.ok(frameActors(210)[0].scale<1.48);
 assert.throws(()=>frameActors(450));assert.throws(()=>frameActors(-1));
});
