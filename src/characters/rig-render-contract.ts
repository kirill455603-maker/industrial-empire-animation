import type rig from './rig-contract.json';
export type Bone=keyof typeof rig.boneParents;
export type View='front'|'side';
export type RigLayer={bone:string;view:string;path:string;width:number;height:number;pivot:number[];offset:number[];zIndex:number};
export type RigManifest={rigVersion:string;layers:RigLayer[]};
export type RigContract={rigVersion:string;views:string[];boneParents:Record<string,string|null>};
export type OffsetFor=(bone:Bone,layer:RigLayer,tilt:boolean)=>readonly number[];
export type RigNode={bone:Bone;layer:RigLayer;left:number;top:number;rotation:number;world:{x:number;y:number;rotation:number};children:RigNode[]};
