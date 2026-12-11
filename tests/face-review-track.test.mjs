import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import * as face from '../src/characters/batch-face.mjs';

const contract = JSON.parse(readFileSync(new URL('../src/characters/rig-contract.json', import.meta.url)));

test('the review cue samples all eight visemes and returns to rest before a cut', () => {
  const cue = frame => face.sampleFaceReviewControls(frame, contract.visemes, 'neutral');
  const controls = Array.from({length: 90}, (_, frame) => cue(frame));
  assert.deepEqual([...new Set(controls.map(control => control.viseme))], contract.visemes);
  assert.equal(controls[89].viseme, 'rest');
  assert.equal(controls[89].blend, 1);
  for (const view of contract.views) {
    const final = face.faceGeometry(view, controls[89]);
    assert.deepEqual(final.mouth, face.faceGeometry(view).mouth);
    assert.ok(controls.some(control => face.faceGeometry(view, control).eyeHeight === 0));
  }
});
