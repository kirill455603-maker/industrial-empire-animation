import {readFileSync,readdirSync,lstatSync,realpathSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve,sep} from 'node:path';
import {auditCharacterBatch} from './character-batch.mjs';
const args=process.argv.slice(2);
if(args.some(a=>a!=='--require-base')||args.length>1)throw Error('Usage: audit-character-batch.mjs [--require-base]');
const root=fileURLToPath(new URL('../',import.meta.url)),source=resolve(root,'src/characters'),publicRoot=realpathSync(resolve(root,'public'));
const read=name=>JSON.parse(readFileSync(resolve(source,name),'utf8'));
const catalog=read('catalog.json'),rig=read('rig-contract.json'),manifests=Object.create(null);
for(const name of readdirSync(source).filter(name=>name.endsWith('-manifest.json'))){
 const id=name.slice(0,-'-manifest.json'.length);
 if(!catalog.characters.some(c=>c.id===id))throw Error('Unregistered manifest: '+name);
 manifests[id]=read(name);
}
const report=auditCharacterBatch(catalog,rig,manifests,path=>{
 const file=resolve(publicRoot,path);
 if(!file.startsWith(publicRoot+sep)||!lstatSync(file).isFile()||realpathSync(file)!==file)throw Error('Unsafe or missing asset path');
 return readFileSync(file);
});
console.log(JSON.stringify(report,null,2));
if(report.summary.invalid||(args.includes('--require-base')&&report.summary.missing))process.exitCode=1;
