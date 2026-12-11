import expressions from './expressions.json' with {type:'json'};
export const EXPRESSION_IDS=Object.freeze(Object.keys(expressions));
export function expressionFor(id,expression){
 if(!['dima','petrovich'].includes(id)||!Object.hasOwn(expressions,expression))throw new RangeError('Unknown V2 character or expression');
 const e=expressions[expression];
 // The older character retains a more restrained eye shape, except in surprise.
 return {...e,eyeHeight:id==='petrovich'&&expression!=='surprise'?Math.round(e.eyeHeight*.78):e.eyeHeight};
}
