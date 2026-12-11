// One fixed view: both sleeve silhouettes are authored relative to the shoulder.
export const SHOULDERS=Object.freeze({
 left:Object.freeze({x:112,y:370,mirror:1}),
 right:Object.freeze({x:334,y:370,mirror:-1})
});
export function shoulderTransform(side,angle=0){
 if(!Object.hasOwn(SHOULDERS,side)||!Number.isFinite(angle)||Math.abs(angle)>60)throw new RangeError('Invalid shoulder pose');
 const {x,y,mirror}=SHOULDERS[side];
 return 'translate('+x+' '+y+') rotate('+angle+') scale('+mirror+' 1)';
}
