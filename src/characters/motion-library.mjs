import {getCharacterProfile} from './character-profiles.mjs';
import {sampleWalk,sampleGesture} from './rig-motion.mjs';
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
