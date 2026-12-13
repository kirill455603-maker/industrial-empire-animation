import {getCharacterProfile} from './character-profiles.mjs';
import {sampleLeg,sampleWalk,contourSupport} from './rig-motion.mjs';
const profile=getCharacterProfile('petrovich'),g=profile.parameters.gait;
export const CYCLE=g.cycle,TRAVEL=g.travel,STANCE=g.stance,UPPER=g.upper,LOWER=g.lower,SCALE=profile.scale,ANKLE=g.ankle,GROUND=ANKLE+g.contact.groundOffset;
export function bootSupport(pitch){return contourSupport(g.contact,pitch);}
export function legPose(frame,shift=0){return sampleLeg(profile,frame,shift);}
export function walkPose(frame){const {hipShift,...pose}=sampleWalk(profile,frame);return pose;}
export function upperPoint(x,y,lean){const a=lean*Math.PI/180;return [x*Math.cos(a)-(y-72)*Math.sin(a),72+x*Math.sin(a)+(y-72)*Math.cos(a)];}
