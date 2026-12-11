import type {CharacterProfile,CharacterView,MotionAction} from './character-profiles.mjs';
export type PoseSample={x:number;hipShift:number;bob:number;lean:number;angles:Record<string,number>};
export function listActions(id:string,view:CharacterView):readonly MotionAction[];
export function sampleAction(id:string,view:CharacterView,action:MotionAction,frame:number):PoseSample;
export type StandingPose='standing'|'arms-crossed'|'hands-on-hips'|'pointing'|'shrugging';
export function listPoses():readonly StandingPose[];
export function samplePose(view:CharacterView,name:StandingPose,weight?:number):PoseSample;

export function locomotionProfile(id:string, action:"walking"|"running"):CharacterProfile;

export type BodyPose='bending'|'sitting'|'holding-tool'|'machine-work'|'phone';
export function listBodyPoses():readonly BodyPose[];
export function sampleBodyPose(manifest:import('./rig-render-contract').RigManifest & {characterId:string}, view:CharacterView, name:BodyPose, weight?:number): {pose:PoseSample; offsetFor?:import('./rig-render-contract').OffsetFor; thighScale?:number};
