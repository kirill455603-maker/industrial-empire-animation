import expressions from './expressions.json' with {type:'json'};
export const EXPRESSION_IDS=Object.freeze(Object.keys(expressions));
export function expressionFor(id,expression){
 if(!['dima','petrovich'].includes(id)||!Object.hasOwn(expressions,expression))throw new RangeError('Unknown V2 character or expression');
 const e=expressions[expression];
 // The older character retains a more restrained eye shape, except in surprise.
 const eyeHeight=id==='petrovich'&&expression!=='surprise'?Math.round(e.eyeHeight*.78):e.eyeHeight;
 // Keep the entire pupil inside the narrower eye ellipse, including clearance from its 7px outline.
 // A bounding rectangle inside the inset ellipse is a conservative containment guarantee.
 const pupilWidth=10,innerWidth=28,innerHeight=eyeHeight-4;
 const pupilX=Math.max(-12,Math.min(12,e.pupilX));
 const verticalSpace=innerHeight*Math.sqrt(1-((Math.abs(pupilX)+pupilWidth)/innerWidth)**2);
 const nominalHeight=Math.min(14,eyeHeight-4);
 const maxY=Math.max(0,Math.floor(Math.min(eyeHeight-nominalHeight,verticalSpace-2)));
 const pupilY=Math.max(-maxY,Math.min(maxY,e.pupilY));
 const pupilHeight=Math.min(nominalHeight,Math.floor(verticalSpace-Math.abs(pupilY)));
 return {...e,eyeHeight,pupilX,pupilY,pupilWidth,pupilHeight};
}
