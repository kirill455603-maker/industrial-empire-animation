import test from 'node:test';
import assert from 'node:assert/strict';
import {SHOULDERS,shoulderTransform} from '../src/v2/shoulders.mjs';
import {samplePerformance,GESTURES} from '../src/v2/performance.mjs';
test('the shoulders are symmetric about the torso and above the chest, with mirrored arm artwork',()=>{
 const {left,right}=SHOULDERS;
 assert.equal(left.y,right.y);assert.ok(left.y>=330&&left.y<=385);
 assert.equal((left.x+right.x)/2,223);assert.ok(left.x<=120&&right.x>=326);
 assert.equal(left.mirror,1);assert.equal(right.mirror,-1);
 assert.throws(()=>shoulderTransform('center',0));assert.throws(()=>shoulderTransform('left',NaN));
 assert.throws(()=>shoulderTransform('right',61));
});
test('all 450 frames retain the same shoulder-local origin and outward gestures',()=>{
 for(let f=0;f<450;f++)for(const p of Object.values(samplePerformance(f).actors)){
  for(const [side,angle] of [['left',p.leftArm],['right',p.rightArm]]){
   const {x,y,mirror}=SHOULDERS[side];
   assert.equal(shoulderTransform(side,angle),'translate('+x+' '+y+') rotate('+angle+') scale('+mirror+' 1)');
   assert.ok(side==='left'?angle>=0:angle<=0);
  }
 }
 for(const [left,right] of Object.values(GESTURES)){assert.ok(left>=0&&right<=0);}
});
