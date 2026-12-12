export type ArmSide='left'|'right';
export const SHOULDERS:Readonly<Record<ArmSide,Readonly<{x:number;y:number;mirror:1|-1}>>>;
export function shoulderTransform(side:ArmSide,angle?:number):string;
