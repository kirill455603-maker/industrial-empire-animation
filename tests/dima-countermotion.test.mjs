import test from 'node:test';
import assert from 'node:assert/strict';
import {sidePose,frontPose,WALK_CYCLE} from '../src/characters/dima-motion.mjs';
const eps=1e-7;
test('at each heel strike the opposite arm is forward and its elbow bends more',()=>{
  const a=sidePose(0).angles,b=sidePose(WALK_CYCLE/2).angles;
  assert.ok(a.leftUpperArm>12 && a.rightUpperArm<-12,'left leg leads, right arm must lead');
  assert.ok(b.rightUpperArm>12 && b.leftUpperArm<-12,'right leg leads, left arm must lead');
  assert.ok(a.rightForearm<a.leftForearm-5);
  assert.ok(b.leftForearm<b.rightForearm-5);
  for(let f=0;f<WALK_CYCLE;f+=.125){
    const p=sidePose(f),q=sidePose(f+WALK_CYCLE),n=sidePose(f+.125);
    for(const k of ['leftUpperArm','rightUpperArm','leftForearm','rightForearm','head']){
      assert.ok(Math.abs(p.angles[k]-q.angles[k])<eps,'cycle discontinuity: '+k);
      assert.ok(Math.abs(p.angles[k]-n.angles[k])<.6,'jerk: '+k);
    }
    assert.ok(Math.abs(p.angles.head+p.bodyLean)<2.5,'head should stabilize against torso pitch');
  }
});
test('front gesture shifts the torso away from the raised screen-right arm and returns to neutral',()=>{
  assert.equal(frontPose(0).bodyLean,0);
  assert.equal(frontPose(89).bodyLean,0);
  assert.ok(frontPose(35).bodyLean<-1.5);
  for(let f=0;f<90;f+=.125){
    const p=frontPose(f),q=frontPose(f+.125);
    assert.ok(p.bodyLean<=eps && p.bodyLean>-4);
    assert.ok(Math.abs(p.bodyLean-q.bodyLean)<.1);
    assert.equal(p.x,540);
  }
});
