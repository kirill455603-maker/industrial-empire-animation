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
