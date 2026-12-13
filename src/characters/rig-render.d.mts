import type {RigContract,RigManifest,View,OffsetFor,RigNode} from './rig-render-contract';
import type {MotionAction} from './character-profiles.mjs';
import type {PoseSample} from './motion-library.mjs';
export function buildRigTree(contract:RigContract,manifest:RigManifest,view:View,pose:PoseSample,offsetFor?:OffsetFor):RigNode;

export function sampleBatchRig(manifest:RigManifest & {characterId:string},view:View,frame:number,action?:MotionAction):{manifest:RigManifest;pose:PoseSample;offsetFor:OffsetFor;x:number;y:number};
