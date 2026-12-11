import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {BATCH_DESIGNS,buildBaseAssets} from '../scripts/author-character-base.mjs';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const rig=JSON.parse(read('src/characters/rig-contract.json'));
const catalog=JSON.parse(read('src/characters/catalog.json'));
const hash=s=>createHash('sha256').update(s).digest('hex');
test('all six authored base designs regenerate the immutable assets and manifests exactly',()=>{
 const {out,manifests}=buildBaseAssets(BATCH_DESIGNS,rig,hash);
 assert.equal(Object.keys(out).length,186);assert.equal(Object.keys(manifests).length,6);
 for(const [path,content] of Object.entries(out))assert.equal(read(path),content,path);
 const ids=Object.keys(manifests);assert.ok(ids.every(id=>catalog.characters.some(c=>c.id===id)));assert.ok(!ids.includes('dima')&&!ids.includes('petrovich'));
 const hashes=Object.values(manifests).flatMap(m=>m.layers.map(l=>l.sha256));assert.equal(new Set(hashes).size,180);
});
test('six new characters retain distinct silhouette geometry and authored attachment lengths',()=>{
 const {manifests}=buildBaseAssets(BATCH_DESIGNS,rig,hash);assert.equal(new Set(Object.values(BATCH_DESIGNS).map(d=>[d.body,d.hip,d.head,d.headH,d.upper,d.lower].join('/'))).size,6);
 for(const [id,m] of Object.entries(manifests))for(const view of rig.views){
  const layers=m.layers.filter(l=>l.view===view),get=bone=>layers.find(l=>l.bone===bone),d=BATCH_DESIGNS[id];assert.equal(layers.length,15);assert.equal(m.qualityStatus,'PROTOTYPE');
  for(const side of ['left','right']){assert.deepEqual(get(side+'Shin').offset,[0,d.upper]);assert.deepEqual(get(side+'Foot').offset,[0,d.lower]);assert.deepEqual(get(side+'Forearm').offset,[0,d.arm]);assert.deepEqual(get(side+'Hand').offset,[0,d.fore]);}
  if(view==='side'){assert.ok(get('leftUpperArm').zIndex<get('torso').zIndex);assert.ok(get('rightUpperArm').zIndex>get('torso').zIndex);}
 }
});

test('corrected revision changes only the 30 malformed layers and retains immutable original files',()=>{
 const manifests=Object.fromEntries(Object.keys(BATCH_DESIGNS).map(id=>[id,JSON.parse(read('src/characters/revisions/'+id+'-0.1.1.json'))]));let changed=0,unchanged=0;
 for(const [id,m] of Object.entries(manifests)){
  const prev=JSON.parse(read('src/characters/revisions/'+id+'-0.1.0.json'));assert.equal(prev.revision,'0.1.0');assert.equal(m.revision,'0.1.1');
  for(const l of m.layers){const p=prev.layers.find(v=>v.id===l.id);assert.equal(hash(read('public/'+p.path)),p.sha256);assert.deepEqual(l.offset,p.offset);assert.deepEqual(l.pivot,p.pivot);assert.equal(l.zIndex,p.zIndex);
   if(l.assetRevision==='0.1.1'){changed++;assert.notEqual(l.sha256,p.sha256);}else{unchanged++;assert.deepEqual(l,p);}
  }
 }assert.equal(changed,30);assert.equal(unchanged,150);
});

for(const [id,design] of Object.entries(BATCH_DESIGNS)){
 test(id+' scalp silhouette follows the authored front and side head views',()=>{
  const m=JSON.parse(read('src/characters/'+id+'-manifest.json'));
  const scalp=view=>{
   const head=m.layers.find(l=>l.view===view&&l.bone==='head');
   assert.ok(head);
   const svg=read('public/'+head.path);
   // The first hair-coloured filled path is the scalp, before eyebrows and facial hair.
   const hair=Array.from(svg.matchAll(/<path\b[^>]*\bd="([^"]+)"[^>]*\bfill="([^"]+)"[^>]*>/g)).find(match=>match[2]===design.hair);
   assert.ok(hair,id+' '+view+' missing scalp');
   assert.ok(svg.includes('data-bone="head"'));
   return hair[1];
  };
  assert.notEqual(scalp('front'),scalp('side'),id+' profile reuses frontal scalp silhouette');
 });
}

test('scalp revision preserves all non-profile-head layers and historical assets',()=>{
 const {manifests}=buildBaseAssets(BATCH_DESIGNS,rig,hash);let changed=0;
 for(const [id,m] of Object.entries(manifests)){
  const prev=JSON.parse(read('src/characters/revisions/'+id+'-0.1.1.json'));
  assert.equal(m.revision,'0.1.2');
  for(const l of m.layers){
   const p=prev.layers.find(v=>v.id===l.id);
   assert.equal(hash(read('public/'+p.path)),p.sha256);
   if(l.id==='side-head'){
    changed++;assert.equal(l.assetRevision,'0.1.2');assert.notEqual(l.sha256,p.sha256);
    const {path,sha256,assetRevision,...geometry}=l,{path:oldPath,sha256:oldHash,assetRevision:oldRevision,...oldGeometry}=p;
    assert.deepEqual(geometry,oldGeometry);
   }else assert.deepEqual(l,p);
  }
 }
 assert.equal(changed,6);
});
