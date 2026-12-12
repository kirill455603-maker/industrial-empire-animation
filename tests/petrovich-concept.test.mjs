import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=view=>readFileSync(new URL('../public/characters/petrovich/concept-0.1.0/'+view+'.svg',import.meta.url),'utf8');
test('Petrovich has distinct original front and side model drawings with identical canvas dimensions',()=>{
 const front=read('front'),side=read('side');
 assert.notEqual(front,side);
 for(const svg of [front,side]){
  assert.match(svg,/^<svg xmlns="http:\/\/www.w3.org\/2000\/svg" viewBox="0 0 360 620"/);
  for(const part of ['legs','torso','arms','head']) assert.ok(svg.includes('data-part="'+part+'"'),part);
  assert.doesNotMatch(svg,/<script|<foreignObject|\bhref=|\bon\w+=/i);
  assert.match(svg,/<\/svg>\s*$/);
 }
 assert.match(front,/data-view="front"/);assert.match(side,/data-view="side"/);
});
