import type {CharacterProfile,ContourContact} from './character-profiles.mjs';
import type {PoseSample} from './motion-library.mjs';
export function contourSupport(contact:ContourContact,pitch:number):number;
export function sampleLeg(profile:CharacterProfile,frame:number,shift?:number):{phase:number;inStance:boolean;x:number;y:number;bob:number;contactX:number;contactY?:number;lift:number;thigh:number;knee:number;foot:number;pitch:number};
export function sampleWalk(profile:CharacterProfile,frame:number):PoseSample;
export function sampleGesture(profile:CharacterProfile,frame:number):PoseSample;
