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
      assert.equal(l.path,'characters/dima/'+m.revision+'/'+view+'/'+l.bone+'.svg');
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
