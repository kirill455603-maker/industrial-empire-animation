import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const profile = JSON.parse(readFileSync(new URL('../src/profile.json', import.meta.url), 'utf8'));
test('technical composition matches approved delivery dimensions and frame rate', () => {
  assert.equal(profile.id, 'InfrastructureSmoke');
  assert.equal(profile.width, 1080);
  assert.equal(profile.height, 1920);
  assert.equal(profile.fps, 30);
  assert.equal(profile.durationInFrames, 90);
  assert.equal(profile.durationInFrames / profile.fps, 3);
});
