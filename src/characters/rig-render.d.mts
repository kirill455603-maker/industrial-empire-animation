import type {RigContract,RigManifest,View,OffsetFor,RigNode} from './rig-render-contract';
import type {PoseSample} from './motion-library.mjs';
export function buildRigTree(contract:RigContract,manifest:RigManifest,view:View,pose:PoseSample,offsetFor?:OffsetFor):RigNode;

export function sampleBatchRig(manifest:RigManifest & {characterId:string},view:View,frame:number):{manifest:RigManifest;pose:PoseSample;offsetFor:OffsetFor;x:number;y:number};
