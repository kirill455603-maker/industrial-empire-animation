import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {listActions, sampleAction} from '../src/characters/motion-library.mjs';
import {getCharacterProfile} from '../src/characters/character-profiles.mjs';
import {sampleBatchRig} from '../src/characters/rig-render.mjs';
import {contourSupport} from '../src/characters/rig-motion.mjs';

const ids = ['dima', 'petrovich', 'viktor', 'alexander', 'mikhailych', 'anna', 'semyonych', 'elena'];
const rad = Math.PI / 180;

test('profile running has alternating contact and flight with finite geometry on all eight rigs', () => {
  for (const id of ids) {
    const {upper, lower, contact, heelX, toeX} = getCharacterProfile(id).parameters.gait;
    assert.ok(listActions(id, 'side').includes('running'));
    const clearance = [];
    for (let frame = 0; frame < 60; frame += .25) {
      const pose = sampleAction(id, 'side', 'running', frame);
      const heels = ['left', 'right'].map(side => {
        const a = pose.angles[side + 'Thigh'] * rad;
        const b = a + pose.angles[side + 'Shin'] * rad;
        const pitch = (b / rad) + pose.angles[side + 'Foot'];
        const support = contact.kind === 'contour'
          ? contourSupport(contact, pitch)
          : contact.y * Math.cos(pitch * rad) + (pitch > 0 ? toeX : heelX) * Math.sin(pitch * rad);
        return upper * Math.cos(a) + lower * Math.cos(b) + pose.bob + support;
      });
      clearance.push(Math.max(...heels));
      assert.ok([pose.x, pose.bob, ...heels].every(Number.isFinite));
    }
    const floor = Math.max(...clearance);
    assert.ok(clearance.some(y => floor - y > 5), id + ' has visible flight');
    assert.ok(clearance.filter(y => floor - y < 1).length > 24, id + ' has sustained support');
    assert.ok(sampleAction(id, 'side', 'running', 30).x > sampleAction(id, 'side', 'walking', 30).x);
  }
  assert.throws(() => sampleAction('dima', 'front', 'running', 0), RangeError);
});

test('the batch renderer samples running instead of falling back to walking', () => {
  const manifest = JSON.parse(readFileSync(new URL('../src/characters/anna-manifest.json', import.meta.url)));
  const running = sampleBatchRig(manifest, 'side', 30, 'running');
  const walking = sampleBatchRig(manifest, 'side', 30);
  assert.deepEqual(running.pose, sampleAction('anna', 'side', 'running', 30));
  assert.ok(running.x > walking.x);
  assert.ok(Number.isFinite(running.y));
  assert.throws(() => sampleBatchRig(manifest, 'front', 30, 'running'), RangeError);
});
