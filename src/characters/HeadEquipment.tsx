import {equipmentRevision, getHeadEquipment, type EquipmentSet} from './character-ppe.mjs';
import type {View} from './rig-render-contract';

export function HeadEquipment({id, view, set}: {id:string; view:View; set:EquipmentSet}) {
  const equipment = getHeadEquipment(id, view, set);
  if (!equipment) return null;
  const {x, radius:r, brimY:y} = equipment.helmet;
  const goggles = equipment.goggles;
  const near = view === 'side';
  const brim = near ? r+34 : r+12;
  return <svg aria-hidden="true" data-asset-revision={equipmentRevision} width={280} height={280} viewBox="-140 -240 280 280"
    style={{position:'absolute', left:-140, top:-240, overflow:'visible', zIndex:3}}>
    <g transform={`translate(${x} ${y})`} stroke="#554124" strokeWidth={3} strokeLinejoin="round">
      <path d={`M${-r} 0 Q${-r*.98} -57 ${-r*.49} -62 Q0 -78 ${r*.51} -59 Q${r*.92} -48 ${r} 0 Z`} fill="#dca84b"/>
      <path d={`M${-r*.47} -48 Q0 -67 ${r*.52} -53`} fill="none" stroke="#f4cb76" strokeWidth={5}/>
      <path d={`M${-r-10} -3 H${brim} Q${brim+4} 5 ${brim-6} 9 H${-r-8} Z`} fill="#edb65a"/>
    </g>
    {goggles && <g stroke="#456065" strokeWidth={2.6} strokeLinejoin="round">
      {near
        ? <path d={`M${goggles.centers[0]-15} ${goggles.y-8} L${x-r*.7} ${goggles.y-15}`} fill="none"/>
        : <path d={`M${goggles.centers[0]} ${goggles.y-3} H${goggles.centers[1]}`} fill="none"/>}
      {goggles.centers.map(center => <rect key={center} x={center-goggles.lensRadius} y={goggles.y-14}
        width={goggles.lensRadius*2} height={28} rx={8} fill="#b3d5d9" fillOpacity={.3}/>)}
    </g>}
  </svg>;
}
