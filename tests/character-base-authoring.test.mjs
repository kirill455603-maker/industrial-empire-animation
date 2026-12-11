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
