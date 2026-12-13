import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildDependencyIndex,selectPreview,previewArgs,FULL_TARGETS} from '../scripts/select-preview.mjs';
const read=name=>JSON.parse(readFileSync(new URL('../src/characters/'+name+'.json',import.meta.url)));
const ids=['viktor','alexander','mikhailych','anna','semyonych','elena'];
const batch=ids.map(id=>read(id+'-manifest'));
const args=[read('dima-manifest'),read('petrovich-manifest'),read('dima-hand-poses')];
const targets=['CharacterBatchMotion','CharacterBatchSheet'];
test('batch resources select the shared animated preview and static sheet',()=>{
 const index=buildDependencyIndex(...args,batch);
 for(const m of batch){
  for(const path of ['src/characters/'+m.characterId+'-manifest.json',...m.layers.map(l=>'public/'+l.path)]){
   const plan=selectPreview([{path,status:'M'}],index);
   assert.equal(plan.mode,'targeted');
   assert.deepEqual(plan.targets,targets);
  }
 }
 assert.deepEqual(selectPreview([{path:'src/characters/rig-render.mjs',status:'M'}],index).targets,FULL_TARGETS);
 assert.throws(()=>buildDependencyIndex(...args,batch.slice(1)));
 assert.throws(()=>buildDependencyIndex(...args,[...batch.slice(1),batch[1]]));
});
test('batch preview commands use the draft clock and correct media formats',()=>{
 assert.deepEqual(previewArgs('CharacterBatchMotion','out/test'),['--no-install','remotion','render','src/index.ts','CharacterBatchDraft','out/test/CharacterBatchMotion.mp4','--codec=h264','--audio-codec=aac','--enforce-audio-track','--concurrency=2','--scale=0.5']);
 assert.deepEqual(previewArgs('CharacterBatchSheet','out/test'),['--no-install','remotion','still','src/index.ts','CharacterBatchSheet','out/test/CharacterBatchSheet.png','--frame=0','--scale=0.5']);
});
