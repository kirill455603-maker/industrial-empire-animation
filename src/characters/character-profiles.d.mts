export type CharacterView='front'|'side';
export type MotionAction='standing-gesture'|'walking'|'running';
type Pair=readonly [number,number];
type PointContact=Readonly<{kind:'point';y:number}>;
export type ContourContact=Readonly<{kind:'contour';y:number;groundOffset:number;strokeRadius:number;points:readonly Pair[];curves:readonly (readonly [Pair,Pair,Pair])[]}>;
export type CharacterProfile=Readonly<{id:string;rigVersion:string;views:readonly CharacterView[];scale:number;parameters:Readonly<{
 gait:Readonly<{cycle:number;stance:number;travel:number;upper:number;lower:number;ankle:number;bob:number;lift:number;heelPitch:number;toePitch:number;heelX:number;toeX:number;hermite:boolean;startX:number;lean:number;leanWave:number;arm:number;elbow:number;elbowWave:number;headWave:number;contact:PointContact|ContourContact}>;
 gesture:Readonly<{rise:Pair;fall:Pair;emphasis:Pair;hip:number;hipEmphasis:number;bobBase:number;bob:number;bobWave:Pair;lean:number;leanEmphasis:number;ankleX:Pair;headWave:Pair;compensateHead:boolean;angles:Readonly<Record<string,readonly [number,number,number]>>}>;
}>}>;
export function getCharacterProfile(id:string):CharacterProfile;
