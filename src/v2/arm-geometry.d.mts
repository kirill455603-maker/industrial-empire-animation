import type {ArmSide} from './shoulders.mjs';
import type {GestureId} from './performance.mjs';
export const BODY_WIDTH:Readonly<Record<'dima'|'petrovich',number>>;
export function armGeometry(side:ArmSide,angle:number,gesture?:GestureId):{bend:number;elbow:{x:number;y:number};wrist:{x:number;y:number};path:string};
