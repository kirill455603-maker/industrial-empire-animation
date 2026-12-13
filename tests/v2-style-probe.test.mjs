import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>JSON.parse(readFileSync(new URL('../'+p,import.meta.url),'utf8'));
const spec=read('src/v2/style-probe.json');
test('V2 probe uses fixed framing and the established vertical render profile',()=>{
 assert.equal(spec.view,'fixed-near-front');assert.deepEqual([spec.width,spec.height,spec.fps,spec.duration],[1080,1920,30,450]);
 assert.deepEqual(spec.characters,['dima','petrovich']);
 for(const c of Object.values(spec.palette))assert.match(c,/^#[0-9a-f]{6}$/i);
});
test('V2 scene beats cover the entire clock without gaps or overlaps',()=>{
 let cursor=0;
 for(const beat of spec.beats){assert.equal(beat.start,cursor);assert.ok(Number.isInteger(beat.end)&&beat.end>cursor);cursor=beat.end;
 if(beat.speaker===null)assert.equal(beat.text,'');else{assert.ok(spec.characters.includes(beat.speaker));assert.ok(beat.text.trim());}}
 assert.equal(cursor,spec.duration);assert.equal(spec.beats.filter(b=>b.speaker!==null).length,3);
});
