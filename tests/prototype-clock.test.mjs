import test from 'node:test';
import assert from 'node:assert/strict';
import {PROTOTYPE_CLOCK,DRAFT_CLOCK,sourceFrame} from '../src/characters/prototype-clock.mjs';
import {previewArgs} from '../scripts/select-preview.mjs';
test('full and draft clocks have identical duration and switch views at 3 seconds',()=>{
 assert.equal(PROTOTYPE_CLOCK.frames/PROTOTYPE_CLOCK.fps,6);
 assert.equal(DRAFT_CLOCK.frames/DRAFT_CLOCK.fps,6);
 for(let f=0;f<PROTOTYPE_CLOCK.frames;f++)assert.equal(sourceFrame(f,1),f);
 for(let f=0;f<DRAFT_CLOCK.frames;f++)assert.equal(sourceFrame(f,DRAFT_CLOCK.step),f*2);
 assert.equal(sourceFrame(44,2),88);assert.equal(sourceFrame(45,2),90);assert.equal(sourceFrame(89,2),178);
});
test('invalid frame and step fail before rendering',()=>{
 for(const [f,s] of [[-1,1],[180,1],[90,2],[0,3],[.5,2],[Infinity,1],[NaN,2]])assert.throws(()=>sourceFrame(f,s),RangeError);
});
test('MP4 previews use native 15 FPS draft compositions, not GIF-only frame skipping',()=>{
 for(const [target,composition] of [['DimaPrototype','DimaDraft'],['PetrovichRigTest','PetrovichDraft']]){
  const args=previewArgs(target,'out/preview/x');assert.equal(args[4],composition);assert.ok(args.includes('--scale=0.5'));assert.ok(!args.some(a=>a.startsWith('--every-nth-frame')));
 }
});
