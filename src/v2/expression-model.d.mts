import type expressions from './expressions.json';
export type ExpressionId=keyof typeof expressions;
export type Expression=typeof expressions[ExpressionId] & {pupilWidth:number;pupilHeight:number};
export const EXPRESSION_IDS:readonly ExpressionId[];
export function expressionFor(id:'dima'|'petrovich',expression:ExpressionId):Expression;
