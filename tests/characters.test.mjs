import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read = (file) => JSON.parse(readFileSync(new URL('../src/characters/' + file, import.meta.url), 'utf8'));
const catalog = read('catalog.json');
const rig = read('rig-contract.json');
test('canonical eight characters are unique and complete as planned passports', () => {
  const ids = ['viktor','alexander','mikhailych','petrovich','dima','anna','semyonych','elena'];
  assert.equal(catalog.schemaVersion, 1);
  assert.equal(new Set(catalog.characters.map(c => c.id)).size, catalog.characters.length);
  for (const id of ids) assert.ok(catalog.characters.some(c => c.id === id));
  assert.ok(catalog.characters.some(c => c.id === catalog.prototypeId));
  for (const c of catalog.characters) {
    for (const key of ['id','name','role','personality','catchphrase']) assert.ok(c[key]?.trim());
    assert.ok(Number.isInteger(c.age) && c.age > 0);
    assert.ok(c.appearance.description && c.appearance.baseOutfit);
    assert.ok(c.voice.timbre && c.voice.speech);
    assert.equal(c.voice.status, 'PROFILE_ONLY');
    assert.equal(c.assetStatus, 'PLANNED');
    assert.deepEqual(c.assetRevisions, []);
    assert.equal(c.firstPublishedEpisode, null);
  }
});
test('canonical relationships reference distinct existing characters', () => {
  const ids = new Set(catalog.characters.map(c => c.id));
  const pairs = new Set();
  for (const r of catalog.relationships) {
    assert.ok(ids.has(r.a) && ids.has(r.b) && r.a !== r.b && r.basis);
    const pair = [r.a,r.b].sort().join(':');
    assert.ok(!pairs.has(pair));
    pairs.add(pair);
  }
  assert.equal(pairs.size,8);
});
test('rig supports both views and all initial emotion, pose and viseme groups', () => {
  assert.deepEqual(rig.views,['front','side']);
  for (const [key,count] of [['emotions',16],['poses',12],['visemes',8]]) {
    assert.equal(rig[key].length,count);
    assert.equal(new Set(rig[key]).size,count);
  }
  assert.equal(rig.faceLayers.length,5);
  assert.equal(rig.boneParents.torso,null);
  assert.equal(Object.keys(rig.boneParents).length,15);
  for (const bone of Object.keys(rig.boneParents)) {
    const seen = new Set();
    let node = bone;
    while(node !== null) {
      assert.ok(Object.hasOwn(rig.boneParents,node),'Unknown bone '+node);
      assert.ok(!seen.has(node),'Cycle at '+node);
      seen.add(node);
      node=rig.boneParents[node];
    }
    assert.ok(seen.has('torso'));
  }
});
