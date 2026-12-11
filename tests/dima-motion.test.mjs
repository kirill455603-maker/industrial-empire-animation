import test from 'node:test';
import assert from 'node:assert/strict';
import {legPose,sidePose,frontPose,WALK_CYCLE,STEP_TRAVEL,LEG_UPPER,LEG_LOWER} from '../src/characters/dima-motion.mjs';
const eps=1e-7;
test('side gait reaches the authored ankle target and keeps planted foot stationary',()=>{
  for(const shift of [0,.5]){
    let previous=null;
    for(let frame=0;frame<90;frame++){
      const leg=legPose(frame,shift),pose=sidePose(frame);
      const a=leg.thigh*Math.PI/180,b=(leg.thigh+leg.knee)*Math.PI/180;
      assert.ok(Math.abs(-LEG_UPPER*Math.sin(a)-LEG_LOWER*Math.sin(b)-leg.x)<eps);
      assert.ok(Math.abs(LEG_UPPER*Math.cos(a)+LEG_LOWER*Math.cos(b)-leg.y)<eps);
      assert.ok(leg.knee>=0 && leg.knee<100);
      assert.ok(Math.abs(leg.thigh+leg.knee+leg.foot-leg.pitch)<eps);
      const world=pose.x+1.95*leg.x;
      if(leg.inStance){
        assert.ok(Math.abs(leg.y+leg.bob-169)<eps);
        assert.equal(leg.pitch,0);
        if(previous?.inStance&&leg.phase>previous.phase)assert.ok(Math.abs(world-previous.world)<eps);
      }
      previous={...leg,world};
    }
  }
  assert.ok(Math.abs(sidePose(WALK_CYCLE).x-sidePose(0).x-STEP_TRAVEL*1.95)<eps);
});
test('gesture eases in and out instead of starting raised',()=>{
  assert.equal(frontPose(0).angles.rightUpperArm,-8);
  assert.equal(frontPose(89).angles.rightUpperArm,-8);
  assert.ok(frontPose(35).angles.rightUpperArm<-30);
  for(let f=0;f<90;f++)assert.ok(Object.values(frontPose(f).angles).every(Number.isFinite));
});
