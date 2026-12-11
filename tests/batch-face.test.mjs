import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {BATCH_DESIGNS, buildBatchFaceAssets} from '../scripts/author-character-base.mjs';
import * as face from '../src/characters/batch-face.mjs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const rig = JSON.parse(read('src/characters/rig-contract.json'));
const hash = data => createHash('sha256').update(data).digest('hex');

test('all twelve animated heads reproduce from source and retain their distinct view anchors', () => {
  const {out, profiles} = buildBatchFaceAssets(BATCH_DESIGNS, rig, hash);
  assert.equal(Object.keys(out).length, 13);
  for (const [path, content] of Object.entries(out)) assert.equal(read(path), content, path);
  for (const views of Object.values(profiles)) {
    assert.equal(views.front.eyes.length, 2);
    assert.equal(views.side.eyes.length, 1);
    assert.notEqual(views.front.mouthX, views.side.mouthX);
    for (const profile of Object.values(views)) {
      const svg = read('public/' + profile.path);
      assert.equal(hash(svg), profile.sha256);
      assert.doesNotMatch(svg, /rx="4\.7"/);
    }
  }
});

test('every contract emotion and viseme changes the geometry in either view', () => {
  for (const view of rig.views) {
    const emotions = rig.emotions.map(emotion => face.faceGeometry(view, {emotion}));
    const visemes = rig.visemes.map(viseme => face.faceGeometry(view, {viseme}));
    assert.equal(new Set(emotions.map(JSON.stringify)).size, rig.emotions.length);
    assert.equal(new Set(visemes.map(v => JSON.stringify(v.mouth))).size, rig.visemes.length);
    const open = face.faceGeometry(view);
    const shut = face.faceGeometry(view, {blink: 1});
    assert.ok(open.eyeHeight > 0);
    assert.equal(shut.eyeHeight, 0);
    assert.throws(() => face.faceGeometry(view, {viseme: 'missing'}), /viseme/);
  }
});


test('labiodental teeth interpolate and both blinks close on draft frames', () => {
  for (const view of rig.views) {
    assert.equal(face.faceGeometry(view, {viseme: 'fv'}).mouth.teeth, 1);
    assert.equal(face.faceGeometry(view, {viseme: 'fv', previousViseme: 'mbp', blend: .5}).mouth.teeth, .5);
    assert.equal(face.faceGeometry(view, {viseme: 'mbp'}).mouth.teeth, 0);
    const closedDraftFrames = Array.from({length: 45}, (_, i) => 2 * i)
      .filter(frame => face.faceGeometry(view, {blink: face.demoBlink(frame)}).eyeHeight === 0);
    assert.equal(closedDraftFrames.length, 2);
    assert.ok(closedDraftFrames[1] - closedDraftFrames[0] > 30);
  }
});

test('shared facial controls can blend expressions without interrupting articulation', () => {
  for (const view of rig.views) {
    const at = weight => face.faceGeometry(view, {
      previousEmotion: 'joy',
      emotion: 'anger',
      emotionBlend: weight,
      viseme: 'fv',
    });
    const direct = emotion => face.faceGeometry(view, {emotion, viseme: 'fv'});
    assert.deepEqual(at(0), direct('joy'));
    assert.deepEqual(at(1), direct('anger'));
    assert.equal(at(.5).browSlope, (at(0).browSlope + at(1).browSlope) / 2);
    assert.equal(at(.5).mouth.teeth, 1);
    const laughter = face.faceGeometry(view, {emotion: 'laughter'});
    assert.ok(laughter.mouth.lower - laughter.mouth.upper >= 12);
    const closed = face.faceGeometry(view, {emotion: 'laughter', viseme: 'mbp'});
    assert.equal(closed.mouth.lower, closed.mouth.upper);
  }
});
