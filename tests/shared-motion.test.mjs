import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {getCharacterProfile} from '../src/characters/character-profiles.mjs';
import {sampleAction,listActions} from '../src/characters/motion-library.mjs';
import {frontPose,sidePose} from '../src/characters/dima-motion.mjs';
import {frontPose as petFront} from '../src/characters/petrovich-front.mjs';
import {walkPose} from '../src/characters/petrovich-motion.mjs';
import baseline from './shared-motion-baseline.json' with {type:'json'};
const cases=[['dima','front','standing-gesture'],['dima','side','walking'],['petrovich','front','standing-gesture'],['petrovich','side','walking']];
const canonical=p=>[p.x,p.hipShift,p.bob,p.lean,...Object.entries(p.angles).sort(([a],[b])=>a<b?-1:a>b?1:0).flatMap(([k,v])=>[k,v])].map(v=>typeof v==='number'?Math.round(v*1e6)/1e6:v);
const digest=poses=>createHash('sha256').update(JSON.stringify(poses)).digest('hex');
test('all 3844 action samples preserve the committed pre-migration pose baseline',()=>{
 for(const [id,view,action] of cases){const samples=[];for(let i=0;i<=960;i++){const pose=sampleAction(id,view,action,i/8);assert.ok([pose.x,pose.hipShift,pose.bob,pose.lean,...Object.values(pose.angles)].every(Number.isFinite));samples.push(canonical(pose));}assert.equal(digest(samples),baseline[`${id}/${view}/${action}`]);}
});
test('profiles expose immutable individual dimensions and supported actions',()=>{
 const d=getCharacterProfile('dima'),p=getCharacterProfile('petrovich');assert.equal(d.rigVersion,'1.0.0');assert.equal(p.rigVersion,'1.0.0');assert.equal(d.parameters.gait.cycle,45);assert.equal(p.parameters.gait.cycle,60);assert.equal(d.parameters.gait.lower,87);assert.equal(p.parameters.gait.lower,101);assert.ok(Object.isFrozen(d.parameters.gait));assert.deepEqual(listActions('dima','front'),['standing-gesture']);assert.deepEqual(listActions('petrovich','side'),['walking','running']);
});
test('invalid character, view, action and time fail closed',()=>{
 for(const args of [['unknown','front','standing-gesture',0],['toString','front','standing-gesture',0],['dima','back','walking',0],['dima','front','walking',0],['petrovich','side','flying',0],['petrovich','side','walking',NaN],['dima','side','walking',-1],['dima','side','walking',Infinity]])assert.throws(()=>sampleAction(...args));assert.throws(()=>getCharacterProfile('__proto__'));assert.throws(()=>listActions('dima','back'));
});
test('legacy adapters retain public shapes',()=>{
 const d=sampleAction('dima','front','standing-gesture',35),s=sampleAction('dima','side','walking',35),p=sampleAction('petrovich','front','standing-gesture',35),w=sampleAction('petrovich','side','walking',35);const {lean:dl,...dr}=d,{lean:sl,...sr}=s,{x:_,...pr}=p,{hipShift:__,...wr}=w;assert.deepEqual(frontPose(35),{...dr,bodyLean:dl});assert.deepEqual(sidePose(35),{...sr,bodyLean:sl});assert.deepEqual(petFront(35),pr);assert.deepEqual(walkPose(35),wr);
});
