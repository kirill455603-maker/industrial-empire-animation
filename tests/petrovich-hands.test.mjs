import test from 'node:test';
import assert from 'node:assert/strict';
import {handPose,handGeometry} from '../src/characters/petrovich-hands.mjs';
test('gesture opens and relaxes the four fingers with a separate outward thumb',()=>{
 for(const side of ['left','right']){
  let prev=handPose(side,0);
  for(let f=0;f<=90;f+=.125){const p=handPose(side,f),g=handGeometry(p);assert.ok(p>=0&&p<=1);assert.ok(Math.abs(p-prev)<.025);prev=p;assert.equal(g.fingers.length,4);assert.match(g.path,/^M.* Z$/);assert.ok(!/NaN|Infinity/.test(g.path));assert.deepEqual(g.wrist,[[-17,-2],[17,-2]]);for(let i=0;i<4;i++){const d=g.fingers[i];assert.ok(d.tip>d.valley+5);if(i)assert.ok(d.x-d.half>g.fingers[i-1].x+g.fingers[i-1].half);}assert.ok(g.thumb.x>g.fingers[3].x+g.fingers[3].half+3);assert.ok(g.thumb.y<g.fingers[3].valley);}
 }
 assert.ok(handPose('right',35)-handPose('right',0)>.6);assert.equal(handPose('right',0),handPose('right',90));assert.ok(handPose('left',35)<.3);
});
test('finger lengths and spacing vary smoothly without moving the wrist anchor',()=>{
 const relaxed=handGeometry(0),open=handGeometry(1);for(let i=0;i<4;i++)assert.ok(open.fingers[i].tip>relaxed.fingers[i].tip+5);assert.ok(open.fingers[3].x-open.fingers[0].x>relaxed.fingers[3].x-relaxed.fingers[0].x);assert.deepEqual(relaxed.wrist,open.wrist);assert.ok(open.thumb.x>relaxed.thumb.x);
});
