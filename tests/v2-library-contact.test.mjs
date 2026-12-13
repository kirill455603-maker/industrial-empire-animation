import test from 'node:test';
import assert from 'node:assert/strict';
import {acting,ease} from '../src/v2/library/acting.mjs';
import cast from '../src/v2/library/cast.json' with {type:'json'};
import {crateLidTransform,crateLidPoint,worldToShoulder,shoulderToWorld,contactArmGeometry,warehouseLeftContact} from '../src/v2/library/contact.mjs';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);
test('lid transform matches authored SVG and its closed contact point',()=>{
 assert.equal(crateLidTransform(0),'translate(0 -40) rotate(-6 140 60)');
 assert.equal(crateLidTransform(1),'translate(0 0) rotate(0 140 60)');
 assert.deepEqual(crateLidPoint(1),{x:108,y:33});
});
test('world/shoulder transforms are inverse with nontrivial body width, rotation and bob',()=>{
 const p={x:570,y:630,scale:1.04,width:1.15,bob:2,bodyTilt:-3};
 const w={x:591,y:1168};const a=shoulderToWorld(worldToShoulder(w,p),p);
 near(a.x,w.x);near(a.y,w.y);
 assert.deepEqual(shoulderToWorld({x:0,y:0},{x:0,y:0,scale:1,width:1,bob:0,bodyTilt:0}),{x:112,y:370});
});
test('all 25 reach/release frames preserve link lengths and touch lid at full contact',()=>{
 for(let frame=365;frame<=389;frame++){
  const m=acting('semenych',frame,'neutral','rest',0).motion;
  const pose={x:570,y:630,scale:1.04,width:cast.semenych.width,bob:m.bob,bodyTilt:m.bodyTilt};
  const lid=Math.max(0,Math.min(1,(frame-372)/13));
  const c=warehouseLeftContact(frame,lid,pose),g=contactArmGeometry(c.target,c.blend);
  near(Math.hypot(g.elbow.x,g.elbow.y),Math.hypot(8,112));
  near(Math.hypot(g.wrist.x-g.elbow.x,g.wrist.y-g.elbow.y),100);
  if(frame>=372&&frame<=385){
   assert.equal(c.blend,1);
   const p=crateLidPoint(ease(lid)),w=shoulderToWorld({x:g.wrist.x,y:g.wrist.y+49},pose);
   near(w.x,462+p.x*1.22);near(w.y,1136+p.y*1.22);
  }
  if(frame===365||frame===389){near(g.wrist.x,-8);near(g.wrist.y,212);near(g.elbow.x,-8);near(g.elbow.y,112);}
 }
});
test('invalid or unreachable contacts fail rather than stretching limbs',()=>{
 assert.throws(()=>contactArmGeometry({x:1000,y:1000},1),/Unreachable/);
 assert.throws(()=>contactArmGeometry({x:10,y:100},-1),/Invalid/);
 assert.throws(()=>crateLidPoint(2),/Invalid/);
});
