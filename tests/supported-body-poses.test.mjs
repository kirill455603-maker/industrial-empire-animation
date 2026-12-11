import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {buildRigTree} from '../src/characters/rig-render.mjs';
import {earAnchor} from '../src/characters/character-ppe.mjs';
import * as motion from '../src/characters/motion-library.mjs';

const file = name => JSON.parse(readFileSync(new URL('../src/characters/' + name + '.json', import.meta.url)));
const rig = file('rig-contract');
const ids = file('catalog').characters.map(character => character.id);

function world(manifest, view, name, weight) {
  const {pose, offsetFor} = motion.sampleBodyPose(manifest, view, name, weight);
  const tree = buildRigTree(rig, manifest, view, pose, offsetFor);
  const nodes = {};
  const collect = node => {
    nodes[node.bone] = {x: node.world.x + pose.x, y: node.world.y + pose.bob, angle: node.world.rotation};
    node.children.forEach(collect);
  };
  collect(tree);
  return nodes;
}

test('sitting and bending preserve foot elevation across both views and all rigs', () => {
  for (const id of ids) {
    const manifest = file(id + '-manifest');
    for (const view of rig.views) {
      const idle = world(manifest, view, 'bending', 0);
      for (const action of ['bending', 'sitting']) {
        for (const w of [.25, .5, 1]) {
          const pose = world(manifest, view, action, w);
          for (const side of ['left', 'right']) {
            const foot = side + 'Foot';
            assert.ok(Math.abs(pose[foot].y - idle[foot].y) < 1e-8, [id, view, action, w, foot].join('/'));
            assert.ok(Math.abs(pose[foot].angle) < 1e-8);
          }
          if (action === 'bending') {
            assert.ok(Math.abs(pose.head.x - idle.head.x) > 10 * w);
            assert.ok(Math.abs(pose.leftFoot.x - idle.leftFoot.x) < 1e-8);
          } else {
            assert.ok(pose.torso.y > idle.torso.y + 32 * w * w * (3 - 2 * w));
            if (view === 'side') {
              assert.ok(Math.abs(pose.leftThigh.angle) > 15 * w);
              assert.ok(pose.leftFoot.x > idle.leftFoot.x + 8 * w);
            } else {
              assert.ok(Math.abs(pose.leftShin.x - idle.leftShin.x) < 30, id + ' front knee spreads beyond the chair');
            }
          }
        }
      }
    }
  }
});

test('prop poses keep the body planted and put both working hands in reach', () => {
  for (const id of ids) {
    const manifest = file(id + '-manifest');
    for (const view of rig.views) {
      const idle = world(manifest, view, 'bending', 0);
      for (const action of ['holding-tool', 'machine-work', 'phone']) {
        const pose = world(manifest, view, action, 1);
        assert.deepEqual(pose.leftFoot, idle.leftFoot);
        assert.deepEqual(pose.rightFoot, idle.rightFoot);
        assert.notDeepEqual(pose.rightHand, idle.rightHand);
        if (action === 'phone') {
          const [earX, earY] = earAnchor(id, view);
          assert.ok(Math.abs(pose.rightHand.x - pose.head.x - earX) < 8, id + ' ' + view);
          assert.ok(Math.abs(pose.rightHand.y - 30 - pose.head.y - earY) < 8);
        }
        if (action === 'machine-work'){
          assert.notDeepEqual(pose.leftHand, idle.leftHand);
          if (view === 'side') assert.ok(pose.rightHand.x - pose.rightUpperArm.x > 45);
        }
      }
    }
  }
});

test('lifting the phone follows a continuous path without flipping the arm at the shoulder', () => {
  for (const id of ids) {
    const manifest = file(id + '-manifest');
    for (const view of rig.views) {
      let previous = world(manifest, view, 'phone', 0);
      for (let step = 1; step <= 120; step++) {
        const pose = world(manifest, view, 'phone', step / 120);
        for (const bone of ['rightUpperArm', 'rightForearm', 'rightHand']) {
          const delta = Math.abs(pose[bone].angle - previous[bone].angle);
          assert.ok(delta < 6, `${id}/${view} step ${step}: ${bone} jumps ${delta.toFixed(1)}°`);
        }
        assert.ok(Math.hypot(
          pose.rightHand.x - pose.rightUpperArm.x,
          pose.rightHand.y - pose.rightUpperArm.y,
        ) > 17, `${id}/${view} step ${step}: wrist crosses shoulder`);
        previous = pose;
      }
    }
  }
});
