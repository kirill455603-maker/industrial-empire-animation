import test from 'node:test';
import assert from 'node:assert/strict';
import {buildRigTree} from '../src/characters/rig-render.mjs';
import {sampleAction} from '../src/characters/motion-library.mjs';
import {breathingPose,upperBodyPoint} from '../src/characters/dima-face.mjs';
import {idlePose,idleUpperPoint} from '../src/characters/petrovich-idle.mjs';
import {upperPoint} from '../src/characters/petrovich-motion.mjs';
import rig from '../src/characters/rig-contract.json' with {type:'json'};
import dima from '../src/characters/dima-manifest.json' with {type:'json'};
import petrovich from '../src/characters/petrovich-manifest.json' with {type:'json'};
const bones=Object.keys(rig.boneParents);
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);
test('both real manifests preserve legacy local transforms, stacking and world positions across 360 frames',()=>{
 for(const [id,manifest] of [['dima',dima],['petrovich',petrovich]])for(const view of ['front','side'])for(let frame=0;frame<90;frame++){
  const walking=view==='side',pose=sampleAction(id,view,walking?'walking':'standing-gesture',frame);
  const breath=id==='dima'?breathingPose(view,frame):idlePose(view,frame);
  const offsetFor=(bone,layer,tilt)=>{
   if(id==='dima'){const inset=bone.endsWith('UpperArm')&&!walking?(bone.startsWith('left')?7:-7):0;const ox=layer.offset[0]+inset,oy=layer.offset[1];return tilt?upperBodyPoint(ox,oy,pose.lean,breath):[ox,oy];}
   return tilt?(walking?upperPoint(...layer.offset,pose.lean):idleUpperPoint(...layer.offset,pose.lean,breath)):layer.offset;
  };
  const tree=buildRigTree(rig,manifest,view,pose,offsetFor);
  let count=0;
  function verify(node,bone,m){
   const layer=manifest.layers.find(l=>l.view===view&&l.bone===bone),tilt=bone==='neck'||bone.endsWith('UpperArm');
   const [x,y]=offsetFor(bone,layer,tilt),rotation=(pose.angles[bone]??0)+(tilt?pose.lean:0),a=rotation*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
   assert.equal(node.bone,bone);assert.equal(node.layer,layer);assert.equal(node.left,x);assert.equal(node.top,y);assert.equal(node.rotation,rotation);assert.equal(node.layer.zIndex,layer.zIndex);
   const [ma,mb,mc,md,tx,ty,angle]=m,worldX=ma*x+mc*y+tx,worldY=mb*x+md*y+ty;
   near(node.world.x,worldX);near(node.world.y,worldY);near(node.world.rotation,angle+rotation);
   const children=bones.filter(b=>rig.boneParents[b]===bone);assert.deepEqual(node.children.map(n=>n.bone),children);count++;
   node.children.forEach((child,i)=>verify(child,children[i],[ma*c+mc*s,mb*c+md*s,-ma*s+mc*c,-mb*s+md*c,worldX,worldY,angle+rotation]));
  }
  verify(tree,'torso',[1,0,0,1,0,0,0]);assert.equal(count,15);
 }
});
