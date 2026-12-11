// Scope: current character prototype videos and control sheets, not mandatory CI.
export const FULL_TARGETS=Object.freeze(['DimaPrototype','DimaHandSheet','PetrovichRigTest','PetrovichModelSheet','CharacterBatchMotion','CharacterBatchSheet']);
const dimaTargets=FULL_TARGETS.slice(0,2),petTargets=FULL_TARGETS.slice(2,4),batchTargets=FULL_TARGETS.slice(4);
export const BATCH_IDS=Object.freeze(['viktor','alexander','mikhailych','anna','semyonych','elena']);
export function buildDependencyIndex(dima,petrovich,hands,batch){
 const index=Object.create(null);
 function add(path,targets){index[path]=Object.freeze([...new Set([...(index[path]??[]),...targets])]);}
 function assets(data,id,field,targets){
  if(data?.characterId!==id||!Array.isArray(data[field])||!data[field].length)throw Error('Incomplete asset inventory: '+id);
  for(const entry of data[field]){
   const path=entry?.path;
   if(typeof path!=='string'||!path.startsWith('characters/'+id+'/')||!/^characters\/[a-z]+\/[A-Za-z0-9._/-]+\.svg$/.test(path)||path.split('/').some(s=>!s||s==='.'||s==='..'))throw Error('Unknown asset path: '+String(path));
   add('public/'+path,targets);
  }
 }
 assets(dima,'dima','layers',dimaTargets);assets(hands,'dima','entries',dimaTargets);assets(petrovich,'petrovich','layers',petTargets);
 add('src/characters/dima-manifest.json',dimaTargets);add('src/characters/dima-hand-poses.json',dimaTargets);add('src/characters/petrovich-manifest.json',petTargets);
 for(const view of ['front','side'])add('public/characters/petrovich/concept-0.1.0/'+view+'.svg',petTargets);
 if(batch!==undefined){
  if(!Array.isArray(batch)||batch.length!==BATCH_IDS.length||new Set(batch.map(m=>m?.characterId)).size!==BATCH_IDS.length)throw Error('Incomplete batch inventory');
  for(const id of BATCH_IDS){const manifest=batch.find(m=>m?.characterId===id);assets(manifest,id,'layers',batchTargets);add('src/characters/'+id+'-manifest.json',batchTargets);}
 }
 return Object.freeze(index);
}
export function selectPreview(changedPaths,dependencyIndex){
 const full=reason=>({mode:'full',targets:[...FULL_TARGETS],reason});
 if(!Array.isArray(changedPaths)||!changedPaths.length||!dependencyIndex)return full('Missing or empty verified diff/index');
 const targets=new Set();
 for(const entry of changedPaths){
  const {path,status}=entry??{};
  if(typeof path!=='string'||!['M','A'].includes(status)||!Object.hasOwn(dependencyIndex,path))return full('Unknown or unsafe change: '+String(path));
  const mapped=dependencyIndex[path];if(!Array.isArray(mapped)||!mapped.length||mapped.some(t=>!FULL_TARGETS.includes(t)))return full('Incomplete dependency mapping: '+path);
  mapped.forEach(t=>targets.add(t));
 }
 if([dimaTargets,petTargets,batchTargets].filter(group=>group.some(t=>targets.has(t))).length>1)return full('Multiple character groups affected');
 return {mode:'targeted',targets:FULL_TARGETS.filter(t=>targets.has(t)),reason:'All changed paths mapped to one character group'};
}
export function parseNameStatus(raw){
 if(raw==='')return [];
 if(typeof raw!=='string'||!raw.endsWith('\0'))throw Error('Incomplete git diff');
 const parts=raw.slice(0,-1).split('\0');if(parts.length%2)throw Error('Unexpected git diff record');
 const changes=[];for(let i=0;i<parts.length;i+=2){const [status,path]=parts.slice(i,i+2);if(!/^[MADTUXB]$/.test(status)||!path)throw Error('Unexpected git diff status/path');changes.push({status,path});}return changes;
}
export function previewArgs(target,dir){
 if(!FULL_TARGETS.includes(target))throw Error('Unknown preview target');
 if(target.endsWith('Sheet'))return ['--no-install','remotion','still','src/index.ts',target,dir+'/'+target+'.png','--frame=0','--scale=0.5'];
 const composition=target==='DimaPrototype'?'DimaDraft':target==='CharacterBatchMotion'?'CharacterBatchDraft':'PetrovichDraft';
 return ['--no-install','remotion','render','src/index.ts',composition,dir+'/'+target+'.mp4','--codec=h264','--audio-codec=aac','--enforce-audio-track','--concurrency=2','--scale=0.5'];
}
