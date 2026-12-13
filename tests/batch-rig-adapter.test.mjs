import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildRigTree} from '../src/characters/rig-render.mjs';
import {getCharacterProfile} from '../src/characters/character-profiles.mjs';
import {contourSupport} from '../src/characters/rig-motion.mjs';
import * as render from '../src/characters/rig-render.mjs';
const read=name=>JSON.parse(readFileSync(new URL('../src/characters/'+name+'.json',import.meta.url)));
const rig=read('rig-contract');
const ids=['viktor','alexander','mikhailych','anna','semyonych','elena'];
const find=(node,bone)=>node.bone===bone?node:node.children.map(n=>find(n,bone)).find(Boolean);
test('batch adapter keeps both views on a common floor and preserves authored layer data',()=>{
 assert.equal(typeof render.sampleBatchRig,'function');
 for(const id of ids){
  const manifest=read(id+'-manifest'),before=JSON.stringify(manifest),g=getCharacterProfile(id).parameters.gait;
  for(const view of ['front','side'])for(let i=0;i<=180;i++){
   const frame=i/2,adapted=render.sampleBatchRig(manifest,view,frame);
   const tree=buildRigTree(rig,adapted.manifest,view,adapted.pose,adapted.offsetFor);
   const floor=[];
   for(const side of ['left','right']){
    const foot=find(tree,side+'Foot').world;
    const support=view==='front'?32.75:contourSupport(g.contact,foot.rotation);
    floor.push(adapted.y+foot.y+support);
    if(view==='front')assert.ok(Math.abs(floor.at(-1))<1e-5,id+' front foot floor');
    else assert.ok(floor.at(-1)<=1e-5,id+' foot penetrates floor');
   }
   assert.ok(Math.abs(Math.max(...floor))<1e-5,id+' no supporting foot');
   if(view==='side'){
    assert.ok(find(tree,'leftUpperArm').layer.zIndex<find(tree,'leftThigh').layer.zIndex);
    assert.ok(find(tree,'leftUpperArm').layer.zIndex<find(tree,'rightThigh').layer.zIndex);
    assert.ok(Math.abs(adapted.x-frame*g.travel/g.cycle)<1e-7,id+' travel');
   }else assert.equal(adapted.x,adapted.pose.hipShift);
  }
  assert.equal(JSON.stringify(manifest),before);
 }
});
test('batch adapter rejects legacy or unknown characters and unsupported frames/views',()=>{
 assert.equal(typeof render.sampleBatchRig,'function');
 const m=read('anna-manifest');
 for(const args of [[{...m,characterId:'unknown'},'front',0],[read('dima-manifest'),'front',0],[m,'back',0],[m,'side',-1],[m,'front',NaN]])assert.throws(()=>render.sampleBatchRig(...args));
});
