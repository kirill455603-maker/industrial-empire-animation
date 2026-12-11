import type {View} from './rig-render-contract';
export const equipmentRevision:string;
export type EquipmentSet='base'|'helmet'|'shop';
export function getHeadEquipment(id:string, view:View, set:EquipmentSet): {
  helmet:{x:number;radius:number;brimY:number};
  goggles:{y:number;centers:number[];lensRadius:number}|null;
}|null;

export function earAnchor(id:string, view:View):[number,number];
