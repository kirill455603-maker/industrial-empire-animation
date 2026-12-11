// Version 0.1: matching vector control points, no crossfade or duplicated fingers.
// Front screen-right hand only. Original immutable pose assets remain available.
const commands=["M","Q","L","Q","L","Q","Q","L","L","Q","Q","L","Q","Q","L","L","Q","Q","L","L","Q","Q","L","Q"];
const contours={"relaxed":[[17,3],[27,1,36,3],[36,14],[36,18,39,21],[45,28],[48,33,44,36],[41,38,38,34],[34,30],[35,48],[35,54,31,54],[27,54,27,49],[26,54],[24,57,22,57],[19,57,19,54],[18,50],[17,51],[14,54,12,51],[11,50,11,49],[10,44],[8,44.5],[6,45,5.5,42.5],[5,41,6,34],[7,28],[8,21,15,16]],"open":[[17,3],[27,1,36,3],[36,14],[35,18,39,22],[47,27],[51,31,48,35],[45,38,41,35],[35,30],[36,47],[36,52,32,52],[28,52,28,47],[27,54],[26,59,22,58],[18,57,19,52],[18,48],[17,53],[16,57,12,55],[9,54,10,49],[10,43],[8,46],[4,49,2.8,44],[2,41,4,35],[7,25],[10,19,16,15]],"fist":[[17,3],[27,1,36,3],[36,14],[35,18,39,20],[44,24],[48,28,46,32],[45,36,42,39],[39,41],[37,43],[35,45,32,46],[30,47,28,47],[26,47],[24,48,22,47],[20,47,19,46],[18,46],[17,45],[15,45,13,43],[11,43,10,41],[9,39],[8.5,38],[7,36,7,34],[7,30,8,28],[8,25],[10,19,16,16]]};
const seams={"relaxed":[[27,49,26,38],[18,50,16,37],[10,44,11,36],[34,30,31,24,27,26],[12,30,15,23,22,22]],"open":[[28,47,27,33],[18,48,18,34],[10,43,11,33],[35,30,31,23,25,25],[13,25,17,19,23,19]],"fist":[[19,41,26,42],[13,35,20,37],[13,30,25,29],[39,35,31,23,27,28],[13,25,17,20,23,20]]};
const ease=t=>t*t*(3-2*t);
const clamp=t=>Math.max(0,Math.min(1,t));
export function handTransition(frame){
  if(!Number.isFinite(frame))throw new Error('Invalid frame');
  for(const [start,end,from,to] of [[16,23,'relaxed','open'],[44,51,'open','fist'],[62,69,'fist','relaxed']]){
    if(frame<start)return {from,to:from,t:0};
    if(frame<=end)return {from,to,t:ease(clamp((frame-start)/(end-start)))};
  }
  return {from:'relaxed',to:'relaxed',t:0};
}
const interpolate=(a,b,t)=>a.map((p,i)=>p.map((v,j)=>v+(b[i][j]-v)*t));
const format=p=>p.map(x=>Number(x.toFixed(5))).join(' ');
export function handMorph(frame){
  const {from,to,t}=handTransition(frame);
  const points=interpolate(contours[from],contours[to],t);
  const details=interpolate(seams[from],seams[to],t);
  const outline=points.map((p,i)=>commands[i]+format(p)).join(' ')+' Z';
  const lines=details.slice(0,3).map(p=>'M'+format(p.slice(0,2))+' L'+format(p.slice(2))).join(' ');
  const curve=p=>'M'+format(p.slice(0,2))+' Q'+format(p.slice(2));
  const fistWeight=(from==='fist'?1-t:0)+(to==='fist'?t:0);
  return {outline,lines,thumb:curve(details[3]),highlight:curve(details[4]),points,fistWeight};
}
