import type {Role} from './Costume';
import type {ExpressionId} from '../expression-model.mjs';
import type {PerformancePose,GestureId} from '../performance.mjs';
export type Viseme='rest'|'a'|'o'|'u'|'i'|'seal'|'lip'|'consonant';
export type Mood=ExpressionId|'sarcasm';
export const speechForms:Record<Viseme,{mouth:string;mouthFill:boolean;teeth:boolean}>;
export function mouthOffsetY(role?:Role):number;
export function ease(x:number):number;
export function acting(role:Role,frame:number,expression?:Mood,gesture?:GestureId,strength?:number):{ironic:boolean;motion:PerformancePose};
