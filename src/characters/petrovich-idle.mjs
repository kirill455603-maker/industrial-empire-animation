// Subtle standing breath; the verified profile walk remains unchanged.
export function idlePose(view,frame){
 if(!['front','side'].includes(view)||!Number.isFinite(frame))throw Error('Invalid idle track');
 const breath=view==='front'?(1-Math.cos(2*Math.PI*frame/90))/2:0;
 return {x:1+.009*breath,y:1+.014*breath};
}
export function idleUpperPoint(x,y,lean,breath){
 const a=lean*Math.PI/180,dx=x*breath.x,dy=(y-72)*breath.y;
 return [dx*Math.cos(a)-dy*Math.sin(a),72+dx*Math.sin(a)+dy*Math.cos(a)];
}
