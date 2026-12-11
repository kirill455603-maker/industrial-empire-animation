// Local wrist coordinates; the right hand has its thumb on the outside.
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
export function handPose(side,frame){
 if(!['left','right'].includes(side)||!Number.isFinite(frame))throw Error('Invalid hand pose');
 const lift=smooth((frame-14)/20)*(1-smooth((frame-58)/22));
 return side==='right'?.16+.74*lift+.04*lift*Math.sin(2*Math.PI*(frame-34)/30):.14+.09*lift;
}
export function handGeometry(open){
 if(!Number.isFinite(open)||open<0||open>1)throw Error('Invalid hand opening');
 const fingers=[44,48,50,46].map((y,i)=>({x:(i-1.5)*(11+open),half:5.2,tip:y+8*open,valley:36-3*open}));
 const thumb={x:29+4*open,y:25+2*open};
 const fmt=x=>Number(x.toFixed(4));
 const p=(x,y)=>`${fmt(x)} ${fmt(y)}`;
 let path='M-17 -2 Q-24 7 -23 20';
 for(const d of fingers){
  path+=` L${p(d.x-d.half,d.tip-6)} Q${p(d.x-d.half,d.tip)} ${p(d.x,d.tip)} Q${p(d.x+d.half,d.tip)} ${p(d.x+d.half,d.tip-6)} L${p(d.x+d.half,d.valley)}`;
 }
 path+=` Q${p(25,34)} ${p(thumb.x-5,thumb.y+6)} Q${p(thumb.x,thumb.y+5)} ${p(thumb.x,thumb.y)} Q${p(thumb.x,thumb.y-5)} ${p(thumb.x-5,thumb.y-7)} L22 10 Q22 1 17 -2 Z`;
 const crease=`M${p(thumb.x-10,20)} Q10 19 8 30 M-15 28 Q-5 25 4 28`;
 return {path,crease,wrist:[[-17,-2],[17,-2]],fingers,thumb};
}
