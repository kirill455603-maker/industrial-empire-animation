import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import cast from '../src/v2/library/cast.json' with {type:'json'};
import dialogue from '../src/v2/library/pilot-lines.json' with {type:'json'};

test('14 pilot lines match the approved Q4 script and cover all eight roles',()=>{
 const script=readFileSync(new URL('../docs/PILOT.md', import.meta.url),'utf8');
 const lines=Array.from(script.matchAll(/^\*\*([^*\n]+):\*\* — (.+)$/gm),m=>m.slice(1));
 assert.equal(lines.length,14);
 assert.deepEqual(dialogue.map(x=>[cast[x.actor].name,x.text]),lines);
 assert.deepEqual(new Set(dialogue.map(x=>x.actor)),new Set(Object.keys(cast)));
 assert.equal(Object.keys(cast).length,8);
 assert.equal(new Set(Object.values(cast).map(x=>x.voice.seed)).size,8);
 dialogue.forEach((line,i)=>{
  assert.equal(line.index,i+1);
  assert.ok(line.slotSeconds>0 && line.slotSeconds<5);
  const {voice,cloth,skin,hair,width}=cast[line.actor];
  assert.deepEqual(Object.keys(voice).sort(),['instruct','seed']);
  assert.match(voice.instruct,/^Fictional animated character, native standard Russian/);
  assert.ok(Number.isInteger(voice.seed));
  for (const color of [cloth,skin,hair]) assert.match(color,/^#[a-f0-9]{6}$/);
  assert.ok(width>=.9 && width<=1.2);
 });
});

import {acting,speechForms,ease} from '../src/v2/library/acting.mjs';
import {armGeometry} from '../src/v2/arm-geometry.mjs';
import world from '../src/v2/library/world.json' with {type:'json'};

test('six layered locations, five assigned machines, twelve props and eight distinct mouth paths',()=>{
 assert.deepEqual(world.views,['front','side']);
 assert.deepEqual(world.planes,['rear','middle','front']);
 assert.equal(Object.keys(world.locations).length,6);
 assert.equal(Object.keys(world.machines).length,5);
 assert.equal(Object.keys(world.props).length,12);
 assert.deepEqual(Object.values(world.placement).flat().sort(),Object.keys(world.machines).sort());
 assert.equal(new Set(Object.values(speechForms).map(x=>x.mouth)).size,8);
});
test('all profiles exercise every gesture and both shoulders throughout the transition',()=>{
 for(const id of Object.keys(cast))for(const gesture of ['rest','explain','question','shrug']){
  for(let f=0;f<120;f++){
   const {motion:m}=acting(id,f,'sarcasm',gesture,ease(Math.sin(f/35)));
   assert.ok(m.blink>=0&&m.blink<=1&&Math.abs(m.headTilt)<=8);
   for(const side of ['left','right']){
    const {wrist}=armGeometry(side,m[side+'Arm'],gesture);
    assert.ok(Number.isFinite(wrist.x)&&Number.isFinite(wrist.y));
   }
  }
 }
 for(const args of [['other',0],['dima',-1],['anna',2,'unknown'],['viktor',5,'neutral','rest',2]]){
  assert.throws(()=>acting(...args));
 }
});

import {inventory} from '../scripts/library-index.mjs';
test('every drawn asset is attributable to source bytes and has a non-public review status',()=>{
 const listing=inventory();
 assert.equal(listing.publicationApproved,false);
 assert.equal(new Set(listing.records.map(r=>r.sha256)).size,31);
 for(const r of listing.records){
  assert.ok(r.paths.every(path=>/^[a-f0-9]{64}$/.test(listing.sourceHashes[path])));
  assert.equal(r.status,'REVIEW_PENDING');
  assert.equal(r.rights,'original-project-art');
 }
});

import lock from '../src/v2/library/design-lock.json' with {type:'json'};
import retakes from '../src/v2/library/retakes.json' with {type:'json'};
test('voice provenance includes only generated profiles and scope-limited repairs',()=>{
 assert.deepEqual(Object.keys(lock.takes).sort(),Object.keys(cast).sort());
 assert.equal(lock.model,'Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign');
 assert.deepEqual(Object.keys(retakes).sort(),[...lock.rejected].sort());
 assert.equal(lock.publicationApproved,false);
 assert.equal(dialogue.filter(l=>l.actor==='viktor').length,7);
 for(const sha of Object.values(lock.takes))assert.match(sha,/^[a-f0-9]{64}$/);
});
