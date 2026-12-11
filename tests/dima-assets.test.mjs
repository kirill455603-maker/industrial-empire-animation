import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const read = p => JSON.parse(readFileSync(new URL('../src/characters/'+p,import.meta.url),'utf8'));
const rig=read('rig-contract.json'), m=read('dima-manifest.json');
test('Dima prototype has a distinct complete and versioned layer set per view',()=>{
  assert.equal(m.characterId,'dima');
  assert.equal(m.rigVersion,rig.rigVersion);
  assert.equal(m.qualityStatus,'PROTOTYPE');
  assert.deepEqual(m.views,rig.views);
  assert.ok(m.origin && m.rights);
  assert.equal(m.layers.length,30);
  assert.equal(new Set(m.layers.map(l=>l.path)).size,30);
  for(const view of m.views){
    const layers=m.layers.filter(l=>l.view===view);
    assert.deepEqual(layers.map(l=>l.bone).sort(),Object.keys(rig.boneParents).sort());
    for(const l of layers){
      assert.equal(l.path,'characters/dima/'+l.assetRevision+'/'+view+'/'+l.bone+'.svg');
      assert.ok(l.width>0 && l.height>0);
      assert.ok(l.pivot.length===2 && l.pivot[0]>=0 && l.pivot[0]<=l.width && l.pivot[1]>=0 && l.pivot[1]<=l.height);
      assert.ok(l.offset.length===2 && l.offset.every(Number.isFinite) && Number.isInteger(l.zIndex));
      const data=readFileSync(new URL('../public/'+l.path,import.meta.url));
      assert.equal(createHash('sha256').update(data).digest('hex'),l.sha256);
      assert.match(data.toString('utf8'),/^<svg xmlns=/);
      assert.doesNotMatch(data.toString('utf8'),/<script|<foreignObject|\bhref=|\bon\w+=/i);
    }
  }
});

test('hand revision preserves both prior asset sets and places thumbs at the authored outer edge',()=>{
  const readRevision=(rev)=>JSON.parse(readFileSync(new URL('../src/characters/revisions/dima-'+rev+'.json',import.meta.url),'utf8'));
  const v1=readRevision('0.1.0'),v2=readRevision('0.2.0');
  assert.equal(m.revision,'0.3.0');
  for(const prev of [v1,v2])for(const l of prev.layers){
    const bytes=readFileSync(new URL('../public/'+l.path,import.meta.url));
    assert.equal(createHash('sha256').update(bytes).digest('hex'),l.sha256);
  }
  for(const l of m.layers){
    const prev=v2.layers.find(p=>p.id===l.id);
    assert.ok(prev);
    if(!l.bone.endsWith('Hand')){assert.deepEqual(l,prev);continue;}
    const edge=l.view==='front'&&l.bone==='leftHand'?'left':'right';
    assert.equal(l.assetRevision,'0.3.0');
    assert.equal(l.thumbEdge,edge);
    assert.notEqual(l.sha256,prev.sha256);
    const svg=readFileSync(new URL('../public/'+l.path,import.meta.url),'utf8');
    assert.ok(svg.includes('data-thumb-edge="'+edge+'"'));
    assert.equal(svg.includes('transform="translate(54 0) scale(-1 1)"'),edge==='left');
  }
  for(const view of m.views){
    const hands=m.layers.filter(l=>l.view===view&&l.bone.endsWith('Hand'));
    assert.equal(hands.length,2);
    assert.notEqual(hands[0].sha256,hands[1].sha256);
  }
});
