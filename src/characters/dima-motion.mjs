import {getCharacterProfile} from './character-profiles.mjs';
import {sampleLeg,sampleWalk,sampleGesture} from './rig-motion.mjs';
const profile=getCharacterProfile('dima'),g=profile.parameters.gait;
export const WALK_CYCLE=g.cycle,STANCE=g.stance,STEP_TRAVEL=g.travel,STANDING_ANKLE_Y=g.ankle,GROUND_Y=g.ankle+g.contact.y,LEG_UPPER=g.upper,LEG_LOWER=g.lower;
export function legPose(frame,shift=0){return sampleLeg(profile,frame,shift);}
export function sidePose(frame){const {lean,...pose}=sampleWalk(profile,frame);return {...pose,bodyLean:lean};}
export function frontPose(frame){const {lean,...pose}=sampleGesture(profile,frame);return {...pose,bodyLean:lean};}
