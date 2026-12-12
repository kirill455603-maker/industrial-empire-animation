import test from 'node:test';
import assert from 'node:assert/strict';
import {frameActors,actorBounds,SAFE_X,sceneLayout} from '../src/v2/framing.mjs';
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

test('shared reaction camera preserves screen-space actor framing while holding the actor fixed in world coordinates',()=>{
 const first=sceneLayout(270);
 for(let f=0;f<450;f++){
  const {camera,actors}=sceneLayout(f),screen=frameActors(f);
  assert.ok(camera.scale>=1);
  assert.ok(camera.x<=1e-8&&camera.y<=1e-8);
  assert.ok(camera.x+spec.width*camera.scale>=spec.width-1e-8);
  assert.ok(camera.y+spec.height*camera.scale>=spec.height-1e-8);
  for(let i=0;i<actors.length;i++){
   const a=actors[i],s=screen[i];
   for(const [actual,expected] of [[camera.x+a.x*camera.scale,s.x],[camera.y+a.y*camera.scale,s.y],[a.scale*camera.scale,s.scale]])assert.ok(Math.abs(actual-expected)<1e-8);
  }
  if(samplePerformance(f).shot==='reaction'){
   const a=actors[0],base=first.actors[0];
   for(const key of ['x','y','scale'])assert.ok(Math.abs(a[key]-base[key])<1e-8);
   const bench=workshop.assets.find(a=>a.id==='workbench').y;
   assert.ok(camera.y+bench*camera.scale<camera.y+(a.y+650*a.scale)*camera.scale);
   if(f>270)assert.ok(camera.scale>sceneLayout(f-1).camera.scale);
  }else assert.deepEqual(camera,{x:0,y:0,scale:1});
 }
 assert.ok(sceneLayout(359).camera.scale>1.18);
 assert.throws(()=>sceneLayout(-1));
});
