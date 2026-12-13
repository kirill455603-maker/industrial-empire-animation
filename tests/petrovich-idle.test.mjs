import test from 'node:test';
import assert from 'node:assert/strict';
import {idlePose,idleUpperPoint} from '../src/characters/petrovich-idle.mjs';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,`${a} != ${b}`);
test('standing breath is subtle, smooth, periodic, and leaves walking at identity',()=>{
 let max=0,prev;
 for(let f=0;f<=180;f+=.125){const p=idlePose('front',f),q=idlePose('front',f+90);assert.ok(p.x>=1&&p.x<=1.009&&p.y>=1&&p.y<=1.014);near(p.x,q.x);near(p.y,q.y);max=Math.max(max,p.y);if(prev)assert.ok(Math.abs(prev.y-p.y)<.0001);prev=p;assert.deepEqual(idlePose('side',f),{x:1,y:1});}
 assert.ok(max>1.01);assert.deepEqual(idlePose('front',0),{x:1,y:1});
});
test('upper attachments follow the same hip-centered affine transform as the jacket',()=>{
 for(let f=0;f<90;f+=.125){const b=idlePose('front',f);assert.deepEqual(idleUpperPoint(0,72,0,b),[0,72]);for(const [x,y] of [[-85,-29],[85,-29],[0,-61]]){const [u,v]=idleUpperPoint(x,y,0,b);near(u,x*b.x);near(v,72+(y-72)*b.y);assert.ok(Math.hypot(u-x,v-y)<2);}}
 for(const a of [-4,0,4]){const r=a*Math.PI/180;const [x,y]=idleUpperPoint(28,-29,a,idlePose('side',33));near(x,28*Math.cos(r)+101*Math.sin(r));near(y,72+28*Math.sin(r)-101*Math.cos(r));}
});
