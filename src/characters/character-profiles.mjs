// Rig-local geometry and authored motion parameters; no character-specific algorithms.
const freeze=o=>{if(o&&typeof o==='object'){for(const v of Object.values(o))freeze(v);Object.freeze(o);}return o;};
const profiles=freeze({
 dima:{id:'dima',rigVersion:'1.0.0',views:['front','side'],scale:1.95,parameters:{
  gait:{cycle:45,stance:.6,travel:145,upper:91,lower:87,ankle:176,bob:1.3,lift:24,heelPitch:-8,toePitch:10,heelX:-24,toeX:59,hermite:false,startX:255,lean:2.4,leanWave:1.3,arm:26,elbow:-23,elbowWave:8,headWave:1.5,contact:{kind:'point',y:38}},
  gesture:{rise:[5,17],fall:[66,20],emphasis:[22,28],hip:-8,hipEmphasis:1,bobBase:.4,bob:1.1,bobWave:[.12,75],lean:-2.7,leanEmphasis:.65,ankleX:[0,0],headWave:[0,90],compensateHead:false,angles:{rightUpperArm:[-8,-39,-6],rightForearm:[-10,-39,-8],rightHand:[0,0,6],leftUpperArm:[7,3,0],leftForearm:[5,4,0],head:[0,-3,1.5]}}
 }},
 petrovich:{id:'petrovich',rigVersion:'1.0.0',views:['front','side'],scale:1.95,parameters:{
  gait:{cycle:60,stance:.65,travel:112,upper:91,lower:101,ankle:190,bob:1.2,lift:20,heelPitch:-6,toePitch:7,heelX:-31,toeX:61,hermite:true,startX:310,lean:2.8,leanWave:.9,arm:18,elbow:-18,elbowWave:6,headWave:1,contact:{kind:'contour',y:43,groundOffset:44.75,strokeRadius:1.75,points:[[-26,0],[26,0],[63,21],[61,43],[-31,43],[-37,29]],curves:[[[63,21],[77,35],[61,43]],[[-31,43],[-43,38],[-37,29]]]}},
  gesture:{rise:[8,20],fall:[62,22],emphasis:[28,34],hip:-5.8,hipEmphasis:.55,bobBase:0,bob:1.15,bobWave:[0,90],lean:-1.7,leanEmphasis:.3,ankleX:[-1,0],headWave:[1,90],compensateHead:true,angles:{rightUpperArm:[0,-22,0],rightForearm:[0,-34,0],leftUpperArm:[0,3,0],head:[0,-3,0]}}
 }}
});
export function getCharacterProfile(id){if(typeof id!=='string'||!Object.hasOwn(profiles,id))throw new RangeError('Unknown character profile: '+String(id));return profiles[id];}
