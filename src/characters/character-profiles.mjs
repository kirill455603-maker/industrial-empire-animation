// Rig-local geometry and authored motion parameters; no character-specific algorithms.
const freeze=o=>{if(o&&typeof o==='object'){for(const v of Object.values(o))freeze(v);Object.freeze(o);}return o;};
// Batch rigs share the same authored shoe construction and motion equations.
// q is the shoe half-width parameter in the original SVG authoring script.
const boot=q=>({kind:'contour',y:31,groundOffset:32.75,strokeRadius:1.75,
 points:[[-q+2,-7],[q-5,-7],[q+28,13],[q+33,31],[-q-5,31]],
 curves:[[[q+28,13],[q+39,23],[q+33,31]],[[-q-5,31],[-q-9,20],[-q+2,-7]]]});
const batchProfile=(id,{upper,lower,q,cycle,stance,travel,lift,arm,elbow,lean,gestureArm,gestureFore,hip,rise,fall})=>({
 id,rigVersion:'1.0.0',views:['front','side'],scale:1.95,parameters:{
 gait:{cycle,stance,travel,upper,lower,ankle:upper+lower-17,bob:1.1,lift,heelPitch:-6,toePitch:7,heelX:-q-5,toeX:q+33,hermite:true,startX:255,lean,leanWave:.9,arm,elbow,elbowWave:5,headWave:1,contact:boot(q)},
 gesture:{rise,fall,emphasis:[28,34],hip,hipEmphasis:.45,bobBase:.6,bob:1.2,bobWave:[.12,90],lean:-1.8,leanEmphasis:.35,ankleX:[0,0],headWave:[.8,90],compensateHead:true,
 angles:{rightUpperArm:[-4,gestureArm,-2],rightForearm:[-6,gestureFore,-4],rightHand:[0,0,3],leftUpperArm:[4,3,0],leftForearm:[4,2,0],head:[0,-2,1]}}
 }});
const profiles=freeze({
 viktor:batchProfile('viktor',{"upper":88,"lower":89,"q":30,"cycle":54,"stance":0.63,"travel":116,"lift":22,"arm":22,"elbow":-19,"lean":2.4,"gestureArm":-30,"gestureFore":-34,"hip":-6,"rise":[7,18],"fall":[66,20]}),
 alexander:batchProfile('alexander',{"upper":101,"lower":96,"q":21,"cycle":48,"stance":0.6,"travel":140,"lift":26,"arm":27,"elbow":-22,"lean":2.1,"gestureArm":-38,"gestureFore":-36,"hip":-7,"rise":[5,16],"fall":[65,18]}),
 mikhailych:batchProfile('mikhailych',{"upper":91,"lower":90,"q":28,"cycle":62,"stance":0.66,"travel":105,"lift":19,"arm":17,"elbow":-16,"lean":3,"gestureArm":-22,"gestureFore":-30,"hip":-5,"rise":[9,21],"fall":[62,23]}),
 anna:batchProfile('anna',{"upper":96,"lower":93,"q":22,"cycle":52,"stance":0.62,"travel":120,"lift":23,"arm":20,"elbow":-18,"lean":1.8,"gestureArm":-28,"gestureFore":-35,"hip":-6,"rise":[6,18],"fall":[68,19]}),
 semyonych:batchProfile('semyonych',{"upper":81,"lower":82,"q":29,"cycle":66,"stance":0.68,"travel":90,"lift":17,"arm":15,"elbow":-16,"lean":3.2,"gestureArm":-19,"gestureFore":-27,"hip":-4,"rise":[10,22],"fall":[61,24]}),
 elena:batchProfile('elena',{"upper":92,"lower":90,"q":23,"cycle":50,"stance":0.61,"travel":125,"lift":24,"arm":24,"elbow":-20,"lean":2,"gestureArm":-34,"gestureFore":-38,"hip":-6,"rise":[5,17],"fall":[67,20]}),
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
