import eyes from './batch-face-profiles.json' with {type:'json'};

export const equipmentRevision = '0.1.0';

const widths = {viktor:79, alexander:65, mikhailych:78, anna:65, semyonych:76, elena:69};
const prototype = {
 dima: {
  front:{radius:67,brimY:-128,y:-79,centers:[-30,30]},
  side:{radius:67,brimY:-127,y:-79,centers:[38],axis:-4},
 },
 petrovich:{
  front:{radius:87,brimY:-128,y:-81,centers:[-43.5,43]},
  side:{radius:83,brimY:-126,y:-82,centers:[34.5],axis:-12},
 },
};

// Head-anchor coordinates for headsets, earrings and phone props.
export function earAnchor(id, view) {
 if(view!=='front'&&view!=='side')throw new RangeError('Unknown head view: '+view);
 if(id==='dima')return view==='front'?[72,-62]:[-40,-59];
 if(id==='petrovich')return view==='front'?[91,-80]:[-88,-79];
 if(!Object.hasOwn(widths,id))throw new RangeError('Unknown head character: '+id);
 const radius=widths[id];
 return view==='front'?[radius-5,(eyes[id].front.eyeY-72)*.49]:[-radius*.43,-66];
}

export function getHeadEquipment(id, view, set) {
 if(view!=='front'&&view!=='side')throw new RangeError('Unknown equipment view: '+view);
 if(!['base','helmet','shop'].includes(set))throw new RangeError('Unknown equipment set: '+set);
 let fit;
 if(Object.hasOwn(prototype,id)) fit=prototype[id][view];
 else if(Object.hasOwn(eyes,id)){
  const {eyes:centers,eyeY:y}=eyes[id][view];
  fit={radius:widths[id],brimY:y-32,y,centers,axis:view==='side'?-5:0};
 }else throw new RangeError('Unknown equipment character: '+id);
 if(set==='base')return null;
 return {
  helmet:{x:fit.axis??0, radius:fit.radius, brimY:fit.brimY},
  goggles:set==='shop'?{y:fit.y,centers:[...fit.centers],lensRadius:view==='side'?18:22}:null,
 };
}
