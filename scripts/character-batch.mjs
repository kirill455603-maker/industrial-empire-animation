import {createHash} from 'node:crypto';
const ids=['viktor','alexander','mikhailych','petrovich','dima','anna','semyonych','elena'];
const version=v=>typeof v==='string'&&/^\d+\.\d+\.\d+$/.test(v);
const text=v=>typeof v==='string'&&v.trim().length>0;
const pair=v=>Array.isArray(v)&&v.length===2&&v.every(Number.isFinite);
const sameSet=(a,b)=>Array.isArray(a)&&a.length===b.length&&new Set(a).size===b.length&&b.every(v=>a.includes(v));
export function buildCharacterBatchPlan(catalog,rig){
 if(!Array.isArray(catalog?.characters)||!sameSet(catalog.characters.map(c=>c.id),ids))throw Error('Invalid canonical character list');
 const bones=Object.keys(rig.boneParents),views=rig.views;
 if(!version(rig.rigVersion)||!sameSet(views,['front','side'])||!bones.includes('torso'))throw Error('Invalid rig contract');
 for(const field of ['faceLayers','emotions','poses','visemes'])if(!Array.isArray(rig[field])||!rig[field].length||!rig[field].every(text)||new Set(rig[field]).size!==rig[field].length)throw Error('Invalid rig requirements: '+field);
 return catalog.characters.map(c=>{
  if(!text(c.name)||!text(c.appearance?.description)||!text(c.appearance?.baseOutfit))throw Error('Incomplete appearance: '+c.id);
  return {id:c.id,name:c.name,appearance:{...c.appearance},manifestPath:'src/characters/'+c.id+'-manifest.json',rigVersion:rig.rigVersion,views:[...views],bones:[...bones],requiredBaseLayers:views.length*bones.length,requiredFaceLayers:[...rig.faceLayers],requiredEmotions:[...rig.emotions],requiredPoses:[...rig.poses],requiredVisemes:[...rig.visemes],voiceStatus:c.voice?.status??'UNKNOWN',requiredEvidence:['versioned assets and rights','motion compatibility','complete face/pose/viseme coverage','visual QA and CP2']};
 });
}
function verifyBase(plan,m,readAsset){
 const issues=[],seen=new Set(),paths=new Set(),layerIds=new Set();let verified=0;
 if(m?.characterId!==plan.id||m?.rigVersion!==plan.rigVersion||!version(m?.revision)||!sameSet(m?.views,plan.views)||!text(m?.origin)||!text(m?.rights)||!['PROTOTYPE','READY'].includes(m?.qualityStatus))issues.push('Invalid manifest identity, version, views or rights declaration');
 if(!Array.isArray(m?.layers))return {verified,issues:[...issues,'Missing layer array']};
 for(const l of m.layers){
  if(!l||!plan.views.includes(l.view)||!plan.bones.includes(l.bone)){issues.push('Unknown view/bone');continue;}
  const key=l.view+'/'+l.bone,expected='characters/'+plan.id+'/'+l.assetRevision+'/'+key+'.svg';
  if(seen.has(key)||paths.has(l.path)||layerIds.has(l.id)){issues.push('Duplicate layer: '+key);continue;}
  seen.add(key);paths.add(l.path);layerIds.add(l.id);
  if(!text(l.id)||!version(l.assetRevision)||l.path!==expected||!Number.isInteger(l.width)||l.width<=0||!Number.isInteger(l.height)||l.height<=0||!pair(l.pivot)||l.pivot[0]<0||l.pivot[0]>l.width||l.pivot[1]<0||l.pivot[1]>l.height||!pair(l.offset)||!Number.isInteger(l.zIndex)||typeof l.sha256!=='string'||!/^[a-f0-9]{64}$/.test(l.sha256)){issues.push('Invalid layer metadata: '+key);continue;}
  try{
   const bytes=readAsset(l.path);
   if(!Buffer.isBuffer(bytes)||createHash('sha256').update(bytes).digest('hex')!==l.sha256)throw Error('SHA-256 mismatch');
   const svg=bytes.toString('utf8');
   // This is a conservative check for current authored SVGs, not a general SVG sanitizer.
   if(!/^<svg xmlns=/.test(svg)||/<script|<foreignObject|\bhref\s*=|\bon\w+\s*=|<!DOCTYPE|<!ENTITY/i.test(svg))throw Error('Unsupported or unsafe SVG');
   verified++;
  }catch(e){issues.push(key+': '+e.message);}
 }
 for(const view of plan.views)for(const bone of plan.bones)if(!seen.has(view+'/'+bone))issues.push('Missing layer: '+view+'/'+bone);
 return {verified,issues};
}
export function auditCharacterBatch(catalog,rig,manifests,readAsset){
 const plan=buildCharacterBatchPlan(catalog,rig);
 if(!manifests||typeof manifests!=='object'||Object.keys(manifests).some(id=>!ids.includes(id))||typeof readAsset!=='function')throw Error('Invalid manifest inventory');
 const characters=plan.map(p=>{
  const present=Object.hasOwn(manifests,p.id),m=present?manifests[p.id]:null;
  const {verified,issues}=present?verifyBase(p,m,readAsset):{verified:0,issues:['Manifest not authored']};
  return {...p,status:!present?'MISSING':issues.length?'INVALID':'BASE_LAYERS_VERIFIED',revision:m?.revision??null,declaredQuality:m?.qualityStatus??null,verifiedBaseLayers:verified,issues,productionReadyVerified:false};
 });
 return {schemaVersion:1,scope:'BASE_SVG_INVENTORY_ONLY',productionReadyVerified:false,summary:{characters:characters.length,baseVerified:characters.filter(c=>c.status==='BASE_LAYERS_VERIFIED').length,missing:characters.filter(c=>c.status==='MISSING').length,invalid:characters.filter(c=>c.status==='INVALID').length,requiredBaseLayers:characters.reduce((sum,c)=>sum+c.requiredBaseLayers,0),verifiedBaseLayers:characters.reduce((sum,c)=>sum+c.verifiedBaseLayers,0)},characters};
}
