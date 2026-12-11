import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {HAND_POSES,handPose} from '../src/characters/dima-hand-motion.mjs';
const read=p=>JSON.parse(readFileSync(new URL('../src/characters/'+p,import.meta.url),'utf8'));
const manifest=read('dima-manifest.json'), variants=read('dima-hand-poses.json');
test('all 12 hand pose combinations preserve the original wrist and thumb direction',()=>{
 assert.equal(variants.baseRevision,manifest.revision);
 assert.deepEqual(variants.poses,HAND_POSES);
 assert.equal(variants.entries.length,12);
 assert.equal(new Set(variants.entries.map(e=>e.view+'/'+e.bone+'/'+e.pose)).size,12);
 for(const l of manifest.layers.filter(l=>l.bone.endsWith('Hand'))){
  const group=variants.entries.filter(e=>e.view===l.view&&e.bone===l.bone);
  assert.deepEqual(group.map(e=>e.pose),HAND_POSES);
  assert.equal(new Set(group.map(e=>e.sha256)).size,3);
  for(const e of group){
   assert.deepEqual(e.pivot,l.pivot);
   assert.equal(e.width,l.width);assert.equal(e.height,l.height);
   assert.equal(e.thumbEdge,l.thumbEdge);
   const data=readFileSync(new URL('../public/'+e.path,import.meta.url));
   assert.equal(createHash('sha256').update(data).digest('hex'),e.sha256);
   const svg=data.toString('utf8');
   assert.ok(svg.startsWith('<svg xmlns='));
   assert.ok(svg.includes('data-thumb-edge="'+e.thumbEdge+'"'));
   assert.equal(svg.includes('transform="translate(54 0) scale(-1 1)"'),e.thumbEdge==='left');
   assert.doesNotMatch(svg,/<script|<foreignObject|\bhref=|\bon\w+=/i);
   if(e.pose==='relaxed'){assert.equal(e.path,l.path);assert.equal(e.sha256,l.sha256);}
   else{assert.ok(svg.includes('data-hand-pose="'+e.pose+'"'));assert.ok(e.path.endsWith(e.bone+'-'+e.pose+'.svg'));}
  }
 }
});
test('action-driven selection is deterministic and covers all poses without missing assets',()=>{
 assert.equal(handPose('front','rightHand',0),'relaxed');
 assert.equal(handPose('front','rightHand',20),'open');
 assert.equal(handPose('front','rightHand',48),'fist');
 assert.equal(handPose('front','rightHand',66),'relaxed');
 assert.equal(handPose('side','rightHand',0),'fist');
 assert.equal(handPose('side','leftHand',0),'relaxed');
 for(const view of ['front','side'])for(const bone of ['leftHand','rightHand'])for(let f=0;f<90;f++){
  const pose=handPose(view,bone,f);
  assert.equal(pose,handPose(view,bone,f));
  assert.ok(variants.entries.some(e=>e.view===view&&e.bone===bone&&e.pose===pose));
 }
 assert.throws(()=>handPose('invalid','rightHand',0));
 assert.throws(()=>handPose('front','head',0));
 assert.throws(()=>handPose('front','rightHand',NaN));
});
