import {getCharacterProfile} from './character-profiles.mjs';
import {locomotionProfile,sampleAction} from './motion-library.mjs';
// Resolve the common rig without React or media dependencies. World coordinates are rig-local.
const pair=v=>Array.isArray(v)&&v.length===2&&v.every(Number.isFinite);
const fail=message=>{throw new Error('Invalid rig: '+message);};
export function buildRigTree(contract,manifest,view,pose,offsetFor=(bone,layer)=>layer.offset){
 if(manifest.rigVersion!==contract.rigVersion||!contract.views.includes(view))fail('version or view');
 const parents=contract.boneParents,bones=Object.keys(parents),roots=bones.filter(b=>parents[b]===null),layers=new Map();
 if(roots.length!==1||roots[0]!=='torso')fail('root');
 for(const bone of bones)if(parents[bone]!==null&&!Object.hasOwn(parents,parents[bone]))fail('parent '+bone);
 for(const layer of manifest.layers){
  if(layer.view!==view)continue;
  if(!Object.hasOwn(parents,layer.bone)||layers.has(layer.bone))fail('unknown or duplicate layer '+layer.bone);
  if(!pair(layer.offset)||!pair(layer.pivot)||!Number.isFinite(layer.zIndex)||!Number.isFinite(layer.width)||layer.width<=0||!Number.isFinite(layer.height)||layer.height<=0||typeof layer.path!=='string'||!layer.path)fail('layer geometry '+layer.bone);
  layers.set(layer.bone,layer);
 }
 if(layers.size!==bones.length)fail('missing layers');
 if(!Number.isFinite(pose.lean))fail('lean');
 for(const [bone,angle] of Object.entries(pose.angles))if(!Object.hasOwn(parents,bone)||!Number.isFinite(angle))fail('angle '+bone);
 const visited=new Set();
 function visit(bone,parent){
  if(visited.has(bone))fail('cycle '+bone);visited.add(bone);
  const layer=layers.get(bone),tilt=bone==='neck'||bone.endsWith('UpperArm'),offset=offsetFor(bone,layer,tilt);
  if(!pair(offset))fail('adjusted offset '+bone);
  const [left,top]=offset,rotation=(pose.angles[bone]??0)+(tilt?pose.lean:0),a=parent.rotation*Math.PI/180;
  const world={x:parent.x+left*Math.cos(a)-top*Math.sin(a),y:parent.y+left*Math.sin(a)+top*Math.cos(a),rotation:parent.rotation+rotation};
  if(![rotation,world.x,world.y,world.rotation].every(Number.isFinite))fail('transform '+bone);
  return {bone,layer,left,top,rotation,world,children:bones.filter(b=>parents[b]===bone).map(b=>visit(b,world))};
 }
 const tree=visit(roots[0],{x:0,y:0,rotation:0});
 if(visited.size!==bones.length)fail('disconnected bones');
 return tree;
}

// Prototype batch adapter. All returned coordinates are rig-local pixels;
// (0,0) in the caller is the floor at the beginning of the action.
const batchIds=new Set(['viktor','alexander','mikhailych','anna','semyonych','elena']);
export function sampleBatchRig(manifest,view,frame,action=view==='side'?'walking':'standing-gesture'){
 const id=manifest?.characterId;
 if(!batchIds.has(id))throw new RangeError('Unsupported batch character: '+String(id));
 const pose=sampleAction(id,view,action,frame);
 const walking=view==='side',p=walking?locomotionProfile(id,action):getCharacterProfile(id),g=p.parameters.gait;
 const hipY=82,sole=32.75;
 // Keep the entire far arm subtree behind both legs. Never mutate the source manifest.
 const layers=walking?manifest.layers.map(layer=>layer.view==='side'&&layer.bone==='leftUpperArm'
  ?{...layer,zIndex:Math.min(...manifest.layers.filter(l=>l.view==='side'&&l.bone.endsWith('Thigh')).map(l=>l.zIndex))-1}
  :layer):manifest.layers;
 const a=pose.lean*Math.PI/180;
 const offsetFor=(bone,layer,tilt)=>{
  const [x,y]=layer.offset;
  if(!tilt)return layer.offset;
  return [x*Math.cos(a)-(y-hipY)*Math.sin(a),hipY+x*Math.sin(a)+(y-hipY)*Math.cos(a)];
 };
 return {manifest:walking?{...manifest,layers}:manifest,pose,offsetFor,
  x:walking?(pose.x-g.startX)/p.scale:pose.hipShift,
  y:pose.bob-hipY-(walking?g.ankle+g.contact.groundOffset:g.upper+g.lower+sole)};
}
