import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import * as batch from '../scripts/character-batch.mjs';
const ids=['viktor','alexander','mikhailych','petrovich','dima','anna','semyonych','elena'];
const catalog={characters:ids.map(id=>({id,name:id,appearance:{description:'distinct appearance',baseOutfit:'clothes'},voice:{status:'PROFILE_ONLY'}}))};
const rig={rigVersion:'1.0.0',views:['front','side'],boneParents:{torso:null,head:'torso'},faceLayers:['mouth'],emotions:['neutral'],poses:['walking'],visemes:['rest']};
const bytes=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"/>');
const sha=createHash('sha256').update(bytes).digest('hex');
const manifest=(id)=>({characterId:id,revision:'0.1.0',rigVersion:rig.rigVersion,views:rig.views,origin:'original',rights:'project',qualityStatus:'PROTOTYPE',layers:rig.views.flatMap(view=>Object.keys(rig.boneParents).map(bone=>({id:view+'-'+bone,view,bone,path:`characters/${id}/0.1.0/${view}/${bone}.svg`,assetRevision:'0.1.0',width:20,height:30,pivot:[10,15],offset:[0,0],zIndex:0,sha256:sha}))) });
const run=(manifests,readAsset=()=>bytes)=>batch.auditCharacterBatch(catalog,rig,manifests,readAsset);
test('requirements derive from canon and keep full coverage separate from baseline graphics',()=>{
 const plan=batch.buildCharacterBatchPlan(catalog,rig);
 assert.deepEqual(plan.map(p=>p.id),ids);assert.equal(plan[0].requiredBaseLayers,4);assert.deepEqual(plan[0].requiredPoses,['walking']);assert.deepEqual(plan[0].requiredVisemes,['rest']);assert.deepEqual(plan[0].requiredEmotions,['neutral']);assert.equal(plan[0].appearance.baseOutfit,'clothes');
});
test('two complete prototype manifests and six missing manifests do not imply READY',()=>{
 const report=run({dima:manifest('dima'),petrovich:manifest('petrovich')});assert.equal(report.summary.baseVerified,2);assert.equal(report.summary.missing,6);assert.equal(report.summary.invalid,0);assert.equal(report.productionReadyVerified,false);assert.equal(report.characters.find(c=>c.id==='dima').status,'BASE_LAYERS_VERIFIED');assert.ok(report.characters.every(c=>c.productionReadyVerified===false));
});
test('wrong identity, missing layer, duplicate layer, invalid geometry and traversal are invalid',()=>{
 const m=manifest('dima');const edits=[{...m,characterId:'anna'},{...m,rigVersion:'2.0.0'},{...m,layers:m.layers.slice(1)},{...m,layers:[...m.layers,m.layers[0]]},{...m,layers:[{...m.layers[0],pivot:[21,15]},...m.layers.slice(1)]},{...m,layers:[{...m.layers[0],path:'../private.svg'},...m.layers.slice(1)]}];
 for(const edit of edits){const r=run({dima:edit});assert.equal(r.summary.invalid,1);assert.equal(r.summary.baseVerified,0);assert.ok(r.characters.find(c=>c.id==='dima').issues.length);}
});
test('hash failure, unavailable file and unsafe SVG are blocked',()=>{
 for(const read of [()=>Buffer.from('<svg/>'),()=>{throw Error('missing');}])assert.equal(run({dima:manifest('dima')},read).summary.invalid,1);
 const bad=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script/></svg>');const m=manifest('dima');m.layers=m.layers.map(l=>({...l,sha256:createHash('sha256').update(bad).digest('hex')}));assert.equal(run({dima:m},()=>bad).summary.invalid,1);
});
test('invalid catalog identities and unsupported manifest entries cannot be silently ignored',()=>{
 assert.throws(()=>batch.buildCharacterBatchPlan({...catalog,characters:[...catalog.characters,catalog.characters[0]]},rig));assert.throws(()=>run({unknown:manifest('unknown')}));
});
