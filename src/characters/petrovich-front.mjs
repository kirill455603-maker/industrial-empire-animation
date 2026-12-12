import {getCharacterProfile} from './character-profiles.mjs';
import {sampleGesture} from './rig-motion.mjs';
const profile=getCharacterProfile('petrovich');
export function frontPose(frame){if(!Number.isFinite(frame))throw Error('Invalid front pose');const {x,...pose}=sampleGesture(profile,frame);return pose;}
