import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {buildRigTree} from '../src/characters/rig-render.mjs';
import * as motion from '../src/characters/motion-library.mjs';

const load = name => JSON.parse(readFileSync(new URL('../src/characters/' + name + '.json', import.meta.url)));
const rig = load('rig-contract');
const ids = load('catalog').characters.map(character => character.id);

function layers(node) {
  return Object.assign({[node.bone]: node.world}, ...node.children.map(layers));
}

test('standing poses can be applied and blended on every character in both views', () => {
  const names = ['standing', 'arms-crossed', 'hands-on-hips', 'pointing', 'shrugging'];
  assert.deepEqual(motion.listPoses(), names);
  for (const id of ids) {
    const manifest = load(id + '-manifest');
    for (const view of rig.views) {
      const idle = motion.samplePose(view, 'standing');
      const points = names.map(name => {
        assert.deepEqual(motion.samplePose(view, name, 0), idle);
        const frame = motion.samplePose(view, name);
        const positions = layers(buildRigTree(rig, manifest, view, frame));
        const blended = layers(buildRigTree(rig, manifest, view, motion.samplePose(view, name, .5)));
        for (const bone of ['leftFoot', 'rightFoot']) assert.deepEqual(blended[bone], positions[bone]);
        return positions;
      });
      const pointing = points[names.indexOf('pointing')];
      assert.ok(pointing.rightHand.x - pointing.rightUpperArm.x > 80, id + ' ' + view);
      assert.ok(Math.abs(pointing.rightHand.y - pointing.rightUpperArm.y) < 40, id + ' ' + view);
      assert.equal(new Set(points.map(p => JSON.stringify([p.leftHand, p.rightHand]))).size, names.length);
    }
  }
  assert.throws(() => motion.samplePose('side', 'running'), RangeError);
  assert.throws(() => motion.samplePose('front', 'pointing', Number.NaN), RangeError);
});
