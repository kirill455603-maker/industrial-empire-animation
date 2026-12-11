import {getCharacterProfile} from './character-profiles.mjs';
import {sampleWalk,sampleGesture} from './rig-motion.mjs';
import {solveTwoBone} from './rig-kinematics.mjs';
import {earAnchor} from './character-ppe.mjs';
const actions=Object.freeze({front:Object.freeze(['standing-gesture']),side:Object.freeze(['walking','running'])});
export function listActions(id,view){const p=getCharacterProfile(id);if(!p.views.includes(view)||!Object.hasOwn(actions,view))throw new RangeError('Unsupported view: '+String(view));return actions[view];}
export function sampleAction(id,view,action,frame){
 if(!Number.isFinite(frame)||frame<0)throw new RangeError('Invalid action frame');
 if(!listActions(id,view).includes(action))throw new RangeError('Unsupported action: '+String(action));
 if(action==='standing-gesture')return sampleGesture(getCharacterProfile(id),frame);
 return sampleWalk(locomotionProfile(id,action),frame);
}

// A shorter support phase leaves both feet airborne twice per cycle.
function runningProfile(profile) {
 const gait = profile.parameters.gait;
 return {...profile, parameters: {...profile.parameters, gait: {
  ...gait, cycle:gait.cycle*.72, stance:.32, travel:gait.travel*1.36,
  ankle:gait.upper+gait.lower-13, lift:gait.lift+16, bob:5, bobPhase:.16,
  lean:gait.lean+5, arm:gait.arm+13, elbow:gait.elbow-20,
  elbowWave:gait.elbowWave+5, heelPitch:-4, toePitch:7,
 }}};
}

export function locomotionProfile(id, action) {
 if(action!=='walking'&&action!=='running')throw new RangeError('Unknown locomotion: '+action);
 const profile=getCharacterProfile(id);
 return action==='running'?runningProfile(profile):profile;
}

// Authored standing poses keep the hip and foot transforms at rest. These
// recipes use rig-local rotation, with positive rotation clockwise.
const standingPoses = {
 standing: {front: {}, side: {}},
 'arms-crossed': {
  front: {leftUpperArm:-22,leftForearm:-73,rightUpperArm:22,rightForearm:62},
  side: {leftUpperArm:28,leftForearm:-112,rightUpperArm:33,rightForearm:-130},
 },
 'hands-on-hips': {
  front: {leftUpperArm:24,leftForearm:-66,rightUpperArm:-24,rightForearm:66},
  side: {leftUpperArm:18,leftForearm:-67,rightUpperArm:21,rightForearm:-70},
 },
 pointing: {
  front: {rightUpperArm:-78,rightForearm:-10,rightHand:3,head:5},
  side: {rightUpperArm:-79,rightForearm:-6,rightHand:-3,head:3},
 },
 shrugging: {
  front: {leftUpperArm:38,leftForearm:67,rightUpperArm:-38,rightForearm:-67,head:-5},
  side: {leftUpperArm:-22,leftForearm:-104,rightUpperArm:-12,rightForearm:-114,head:-5},
 },
};

const poseNames = Object.freeze(Object.keys(standingPoses));
export function listPoses() {
 return poseNames;
}

export function samplePose(view, name, weight = 1) {
 if (!Object.hasOwn(actions, view)) throw new RangeError('Unsupported view: ' + view);
 if (!Object.hasOwn(standingPoses, name)) throw new RangeError('Unknown standing pose: ' + name);
 if (!Number.isFinite(weight) || weight < 0 || weight > 1) throw new RangeError('Invalid pose weight');
 const blend = weight * weight * (3 - 2 * weight);
 const angles = blend === 0 ? {} : Object.fromEntries(
  Object.entries(standingPoses[name][view]).map(([bone, degrees]) => [bone, degrees * blend]),
 );
 return {x: 0, hipShift: 0, bob: 0, lean: 0, angles};
}

const degreesPerRadian=180/Math.PI;
function aimChain(upper,lower,target,sign){
 const {thigh,knee}=solveTwoBone(...target,Math.hypot(...upper),Math.hypot(...lower),sign);
 const upperRest=Math.atan2(-upper[0],upper[1]),lowerRest=Math.atan2(-lower[0],lower[1]);
 return [(thigh-upperRest)*degreesPerRadian,(knee+upperRest-lowerRest)*degreesPerRadian];
}

// Keep the wrist outboard while it passes shoulder height. A straight
// wrist path crosses the elbow solver's folded singularity on some rigs.
function phoneWristPath(rest,target,clearance,t){
 const start=1-t;
 const control=[clearance,(rest[1]+target[1])/2];
 return rest.map((n,i)=>start*start*n+2*start*t*control[i]+t*t*target[i]);
}

const bodyPoses=Object.freeze(['bending','sitting','holding-tool','machine-work','phone']);
export function listBodyPoses(){
 return bodyPoses;
}
// Both poses are derived from the artwork's joint coordinates, including
// the small off-axis leg offsets in the original two characters.
export function sampleBodyPose(manifest, view, name, weight = 1) {
 if(!bodyPoses.includes(name))throw new RangeError('Unknown body pose: '+name);
 const pose=samplePose(view,'standing',weight);
 const ratio=weight*weight*(3-2*weight);
 if(ratio===0)return {pose};
 const joints=new Map(manifest.layers.filter(layer=>layer.view===view).map(layer=>[layer.bone,layer.offset]));
 const joint=bone=>{
  const offset=joints.get(bone);
  if(!offset)throw new RangeError('Missing body pose joint: '+bone);
  return offset;
 };
 if(name==='holding-tool'||name==='machine-work'||name==='phone'){
  const sides=name==='machine-work'?['left','right']:['right'];
  for(const side of sides){
   const direction=side==='right'?1:-1;
   const shoulder=joint(side+'UpperArm'),elbow=joint(side+'Forearm'),wrist=joint(side+'Hand');
   const arm=Math.hypot(...elbow)+Math.hypot(...wrist);
   let target=[view==='side'?arm*.66:-direction*arm*.24,arm*.55];
   let pitch=view==='side'?-65:-direction*28;
   if(name==='phone'){
    const [neckX,neckY]=joint('neck'),[headX,headY]=joint('head');
    const [earX,earY]=earAnchor(manifest.characterId,view);
    // The test phone's center is 30 px beyond the wrist along the hand axis.
    target=[neckX+headX+earX-shoulder[0],neckY+headY+earY+30-shoulder[1]];
    // Keep a small elbow bend even if an ear lies outside the reach envelope.
    const reach=arm*.98;
    const distance=Math.hypot(...target);
    if(distance>reach)target=target.map(n=>n*reach/distance);
    pitch=-180;
   }else if(name==='machine-work'){
    target=[view==='side'?arm*.72+direction*4:direction*arm*.09,arm*.47+direction*4];
   }
   const rest=[elbow[0]+wrist[0],elbow[1]+wrist[1]];
   const phone=name==='phone';
   const clearance=arm*(view==='side'?1.1:.66);
   const at=phone?phoneWristPath(rest,target,clearance,ratio):rest.map((n,i)=>n+(target[i]-n)*ratio);
   let [upper,lower]=aimChain(elbow,wrist,at,view==='side'?-1:direction);
   // At the end of the arc, an ear can lie across the vertical axis.
   // Preserve the angle branch used to approach it.
   if(phone&&at[1]<0&&at[0]*clearance<0)upper-=Math.sign(clearance)*360;
   pose.angles[side+'UpperArm']=upper;
   pose.angles[side+'Forearm']=lower;
   pose.angles[side+'Hand']=pitch*ratio-upper-lower;
  }
  return {pose};
 }
 const left=joint('leftThigh'),right=joint('rightThigh');
 if(name==='bending'){
  const pivot=[(left[0]+right[0])/2,(left[1]+right[1])/2];
  const degrees=(view==='side'?36:18)*ratio;
  const radians=degrees*Math.PI/180;
  const rotate=([x,y],a)=>[Math.cos(a)*x-Math.sin(a)*y,Math.sin(a)*x+Math.cos(a)*y];
  const rotated=rotate(pivot,radians);
  pose.x=pivot[0]-rotated[0];
  pose.bob=pivot[1]-rotated[1];
  pose.angles={torso:degrees,leftThigh:-degrees,rightThigh:-degrees,head:-degrees*.28};
  const offsetFor=(bone,layer)=>{
   if(!bone.endsWith('Thigh'))return layer.offset;
   const [x,y]=layer.offset;
   return rotate([x-pose.x,y-pose.bob],-radians);
  };
  return {pose,offsetFor};
 }

 const legLength=Math.min(...['left','right'].map(side=>Math.hypot(...joint(side+'Shin'))));
 const thighScale=view==='front'?1-.45*ratio:1;
 pose.bob=(view==='front'?legLength*.45+3:legLength*.69)*ratio;
 const offsetFor=(bone,layer)=>{
  if(!bone.endsWith('Shin')||thighScale===1)return layer.offset;
  return [layer.offset[0],layer.offset[1]*thighScale];
 };
 for(const side of ['left','right']){
  const [ux,uy]=joint(side+'Shin'),[lx,ly]=joint(side+'Foot');
  const direction=side==='left'?-1:1;
  const deltaX=view==='side'?.82*legLength*ratio:0;
  const [upper,lower]=aimChain([ux,uy*thighScale],[lx,ly],[ux+lx+deltaX,uy+ly-pose.bob],view==='side'?1:direction);
  pose.angles[side+'Thigh']=upper;
  pose.angles[side+'Shin']=lower;
  pose.angles[side+'Foot']=-upper-lower;
 }
 return {pose,offsetFor,thighScale};
}
