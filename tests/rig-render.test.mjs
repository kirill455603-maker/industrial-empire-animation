import test from 'node:test';
import assert from 'node:assert/strict';
import * as renderer from '../src/characters/rig-render.mjs';
const contract={rigVersion:'1.0.0',views:['front','side'],boneParents:{torso:null,neck:'torso',head:'neck',leftUpperArm:'torso',leftForearm:'leftUpperArm'}};
const layer=(view,bone,x,y,z)=>({view,bone,path:`${view}/${bone}.svg`,width:20,height:30,pivot:[10,15],offset:[x,y],zIndex:z});
const manifest={rigVersion:'1.0.0',layers:['front','side'].flatMap(view=>[layer(view,'head',0,-4,4),layer(view,'leftForearm',0,10,1),layer(view,'leftUpperArm',-8,0,-3),layer(view,'neck',0,-12,2),layer(view,'torso',0,0,0)])};
const pose={x:540,hipShift:0,bob:0,lean:10,angles:{torso:90,neck:20,leftUpperArm:-10,leftForearm:5}};
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);
test('rig tree preserves contract order, local z and original pivot; inherited transforms compose',()=>{
 const t=renderer.buildRigTree(contract,manifest,'side',pose,(bone,l,tilt)=>[l.offset[0]+(tilt?2:0),l.offset[1]]);
 assert.equal(t.bone,'torso');assert.deepEqual(t.children.map(n=>n.bone),['neck','leftUpperArm']);
 const [neck,arm]=t.children,head=neck.children[0],forearm=arm.children[0];
 assert.equal(neck.rotation,30);assert.equal(arm.rotation,0);assert.equal(arm.layer.zIndex,-3);assert.deepEqual(head.layer.pivot,[10,15]);assert.equal(head.layer.view,'side');
 near(neck.world.x,12);near(neck.world.y,2);near(neck.world.rotation,120);
 near(head.world.x,12+4*Math.sin(120*Math.PI/180));near(head.world.y,2-4*Math.cos(120*Math.PI/180));
 near(arm.world.x,0);near(arm.world.y,-6);near(forearm.world.x,-10);near(forearm.world.y,-6);near(forearm.world.rotation,95);
});
test('rig preflight rejects missing, duplicate, malformed and incompatible layers',()=>{
 const changes=[{...manifest,rigVersion:'2.0.0'},{...manifest,layers:manifest.layers.filter(l=>!(l.view==='side'&&l.bone==='head'))},{...manifest,layers:[...manifest.layers,manifest.layers[5]]},{...manifest,layers:manifest.layers.map(l=>l.bone==='head'?{...l,offset:[0,NaN]}:l)},{...manifest,layers:manifest.layers.map(l=>l.bone==='head'?{...l,zIndex:Infinity}:l)}];
 for(const m of changes)assert.throws(()=>renderer.buildRigTree(contract,m,'side',pose),/Invalid rig:/);
 assert.throws(()=>renderer.buildRigTree(contract,manifest,'back',pose),/Invalid rig:/);assert.throws(()=>renderer.buildRigTree(contract,manifest,'side',{...pose,angles:{head:NaN}}),/Invalid rig:/);assert.throws(()=>renderer.buildRigTree(contract,manifest,'side',pose,()=>[0,NaN]),/Invalid rig:/);
});
test('rig preflight rejects disconnected cycles and unknown parents',()=>{
 for(const parents of [{...contract.boneParents,neck:'head',head:'neck'},{...contract.boneParents,neck:'missing'}])assert.throws(()=>renderer.buildRigTree({...contract,boneParents:parents},manifest,'side',pose),/Invalid rig:/);
});
