import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {join,dirname} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {buildDependencyIndex,selectPreview,parseNameStatus,previewArgs,FULL_TARGETS} from '../scripts/select-preview.mjs';
const dima={characterId:'dima',layers:[{path:'characters/dima/0.1.0/front/head.svg'}]};
const petrovich={characterId:'petrovich',layers:[{path:'characters/petrovich/0.1.0/front/head.svg'}]};
const hands={characterId:'dima',entries:[{path:'characters/dima/hands/0.1.0/front/open.svg'}]};
const index=buildDependencyIndex(dima,petrovich,hands);
const change=(path,status='M')=>({path,status});
const expectFull=changes=>{const plan=selectPreview(changes,index);assert.equal(plan.mode,'full');assert.deepEqual(plan.targets,FULL_TARGETS);};
test('known resource or character manifest selects only affected character previews',()=>{
 for(const c of [change('public/characters/dima/0.1.0/front/head.svg'),change('public/characters/dima/hands/0.1.0/front/open.svg','A'),change('src/characters/dima-manifest.json')])assert.deepEqual(selectPreview([c],index).targets,['DimaPrototype','DimaHandSheet']);
 const plan=selectPreview([change('public/characters/petrovich/concept-0.1.0/front.svg')],index);assert.equal(plan.mode,'targeted');assert.deepEqual(plan.targets,['PetrovichRigTest','PetrovichModelSheet']);
});
test('both characters, shared code, lockfile, unknown, deleted and renamed paths fail closed',()=>{
 expectFull([change('src/characters/dima-manifest.json'),change('src/characters/petrovich-manifest.json')]);
 for(const p of ['src/characters/rig-kinematics.mjs','src/characters/rig-contract.json','package-lock.json','unknown.svg','public/characters/dima/unknown.svg'])expectFull([change(p)]);
 for(const status of ['D','R100','T','C100','U'])expectFull([change('src/characters/dima-manifest.json',status)]);
 expectFull([]);expectFull(null);assert.equal(selectPreview([change('src/characters/dima-manifest.json')],null).mode,'full');
});
test('dependency index rejects malformed paths, empty inventories and wrong character',()=>{
 for(const p of ['../head.svg','characters/petrovich/head.svg','characters/dima/../head.svg','characters/dima//head.svg','characters/dima/a.png'])assert.throws(()=>buildDependencyIndex({...dima,layers:[{path:p}]},petrovich,hands));
 assert.throws(()=>buildDependencyIndex({...dima,layers:[]},petrovich,hands));assert.throws(()=>buildDependencyIndex(petrovich,petrovich,hands));
});
test('NUL diff parser keeps literal filenames and rejects incomplete or rename records',()=>{
 assert.deepEqual(parseNameStatus('M\0a b.svg\0A\0c.svg\0'),[change('a b.svg'),change('c.svg','A')]);
 assert.deepEqual(parseNameStatus(''),[]);for(const s of ['M\0a.svg','M\0','R100\0a\0b\0','M\0\0'])assert.throws(()=>parseNameStatus(s));
});
test('draft commands preserve original composition timeline and select 540x960, 15fps',()=>{
 const v=previewArgs('DimaPrototype','out/preview/x');assert.deepEqual(v,['--no-install','remotion','render','src/index.ts','DimaDraft','out/preview/x/DimaPrototype.mp4','--codec=h264','--audio-codec=aac','--enforce-audio-track','--concurrency=2','--scale=0.5']);
 assert.deepEqual(previewArgs('DimaHandSheet','out/preview/x'),['--no-install','remotion','still','src/index.ts','DimaHandSheet','out/preview/x/DimaHandSheet.png','--frame=0','--scale=0.5']);assert.throws(()=>previewArgs('Unknown','out/preview/x'));
});

test('current manifests and hand inventory have complete preview mappings',()=>{
 const read=name=>JSON.parse(readFileSync(new URL('../src/characters/'+name,import.meta.url),'utf8'));
 const d=read('dima-manifest.json'),p=read('petrovich-manifest.json'),h=read('dima-hand-poses.json'),i=buildDependencyIndex(d,p,h);
 for(const a of [...d.layers,...h.entries])assert.deepEqual(i['public/'+a.path],['DimaPrototype','DimaHandSheet']);
 for(const a of p.layers)assert.deepEqual(i['public/'+a.path],['PetrovichRigTest','PetrovichModelSheet']);
});
test('CLI uses actual git changes and falls back on dirty or unknown input',()=>{
 const dir=mkdtempSync(join(tmpdir(),'ie-preview-'));
 const git=(...args)=>execFileSync('git',args,{cwd:dir,encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim();
 const write=(path,data)=>{const file=join(dir,path);mkdirSync(dirname(file),{recursive:true});writeFileSync(file,data);};
 const plan=base=>JSON.parse(execFileSync(process.execPath,[fileURLToPath(new URL('../scripts/render-preview.mjs',import.meta.url)),'--plan','--base',base],{cwd:dir,encoding:'utf8'}));
 try{
  git('init','-q');git('config','user.name','Preview test');git('config','user.email','test@example.invalid');
  for(const [path,data] of [['dima-manifest.json',dima],['petrovich-manifest.json',petrovich],['dima-hand-poses.json',hands]])write('src/characters/'+path,JSON.stringify(data));
  for(const id of ['viktor','alexander','mikhailych','anna','semyonych','elena'])write('src/characters/'+id+'-manifest.json',JSON.stringify({characterId:id,layers:[{path:'characters/'+id+'/0.1.0/front/head.svg'}]}));
  const asset='public/'+dima.layers[0].path;write(asset,'<svg/>');git('add','.');git('commit','-qm','base');const base=git('rev-parse','HEAD');
  write(asset,'<svg><!--new--></svg>');assert.equal(plan(base).mode,'full');git('add','.');git('commit','-qm','asset');assert.deepEqual(plan(base).targets,['DimaPrototype','DimaHandSheet']);
  assert.equal(plan('bad').mode,'full');git('rm',asset);git('commit','-qm','remove');assert.equal(plan(base).mode,'full');
  write('unknown.txt','new');git('add','.');git('commit','-qm','unknown');assert.equal(plan(base).mode,'full');
 }finally{rmSync(dir,{recursive:true,force:true});}
});
