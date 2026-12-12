import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const read=p=>JSON.parse(readFileSync(new URL('../src/characters/'+p,import.meta.url),'utf8'));
const rig=read('rig-contract.json'),m=read('petrovich-manifest.json');
test('Petrovich supplies every bone in both views with immutable verifiable files',()=>{
 assert.equal(m.characterId,'petrovich');assert.equal(m.rigVersion,rig.rigVersion);
 assert.equal(m.qualityStatus,'PROTOTYPE');assert.deepEqual(m.views,rig.views);
 assert.ok(m.origin&&m.rights);assert.equal(m.layers.length,30);
 assert.equal(new Set(m.layers.map(l=>l.path)).size,30);
 for(const view of rig.views){
  const layers=m.layers.filter(l=>l.view===view);
  assert.deepEqual(layers.map(l=>l.bone).sort(),Object.keys(rig.boneParents).sort());
  for(const l of layers){
   assert.equal(l.path,'characters/petrovich/'+l.assetRevision+'/'+view+'/'+l.bone+'.svg');
   const bytes=readFileSync(new URL('../public/'+l.path,import.meta.url));
   assert.equal(createHash('sha256').update(bytes).digest('hex'),l.sha256);
   const svg=bytes.toString('utf8');
   assert.match(svg,/^<svg xmlns=/);assert.doesNotMatch(svg,/<script|<foreignObject|\bhref=|\bon\w+=/i);
   assert.ok(svg.includes('data-bone="'+l.bone+'"')&&svg.includes('data-view="'+view+'"'));
  }
 }
});
test('neutral rig reconstructs the authored attachment points without cycles or offset drift',()=>{
 for(const view of m.views){
  const layers=m.layers.filter(l=>l.view===view);
  for(const l of layers){
   assert.ok(l.pivot.length===2&&l.pivot[0]>=0&&l.pivot[0]<=l.width&&l.pivot[1]>=0&&l.pivot[1]<=l.height);
   assert.ok(l.offset.length===2&&l.offset.every(Number.isFinite)&&Number.isInteger(l.zIndex));
   const parent=rig.boneParents[l.bone];
   if(parent===null){assert.deepEqual(l.offset,[0,0]);continue;}
   const p=layers.find(k=>k.bone===parent);
   assert.deepEqual(l.offset.map((v,i)=>v+p.pivot[i]),l.pivot);
  }
  for(const side of ['left','right']){
   const arm=layers.find(l=>l.bone===side+'Forearm'),hand=layers.find(l=>l.bone===side+'Hand');
   assert.ok(arm.offset[1]>=48&&arm.offset[1]<=60);
   assert.equal(hand.offset[1],52);
   assert.equal(layers.find(l=>l.bone===side+'Foot').offset[1],101);
  }
 }
});
