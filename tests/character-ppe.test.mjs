import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import * as ppe from '../src/characters/character-ppe.mjs';

const load = name => JSON.parse(readFileSync(new URL('../src/characters/' + name + '.json', import.meta.url)));

test('safety equipment fits the rig locally and clears the eyes in both views', () => {
  const {characters} = load('catalog');
  const {views} = load('rig-contract');
  for (const {id} of characters) {
    for (const view of views) {
      const helmet = ppe.getHeadEquipment(id, view, 'helmet');
      const shop = ppe.getHeadEquipment(id, view, 'shop');
      assert.deepEqual(shop.helmet, helmet.helmet);
      assert.equal(shop.goggles.centers.length, view === 'front' ? 2 : 1);
      assert.ok(shop.helmet.brimY < shop.goggles.y - 12);
      assert.ok(shop.helmet.radius > 50);
      assert.equal(helmet.goggles, null);
      assert.equal(ppe.getHeadEquipment(id, view, 'base'), null);
    }
  }
  assert.throws(() => ppe.getHeadEquipment('missing', 'front', 'shop'), RangeError);
  assert.throws(() => ppe.getHeadEquipment('dima', 'back', 'shop'), RangeError);
});
