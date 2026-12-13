import {V2EndCard} from '../EndCard';
import {AbsoluteFill,useCurrentFrame} from 'remotion';
import {Worker} from '../StyleProbe';
import {WorkshopGrain} from '../Workshop';
import {acting,ease,speechForms,type Mood,type Viseme} from './acting.mjs';
import type {Role} from './Costume';
import {Location,type Place} from './Location';
import {Prop,type Item} from './Props';
import {Machine,type Equipment} from './Machines';
import cast from './cast.json';
import world from './world.json';

const roles=Object.keys(cast) as Role[];
const places=Object.keys(world.locations) as Place[];
const equipment=Object.keys(world.machines) as Equipment[];
const props=Object.keys(world.props) as Item[];
const mouths=Object.keys(speechForms) as Viseme[];
const moods:Mood[]=['confidence','confused','annoyed','sarcasm','surprise','neutral','sarcasm','annoyed'];

function Cast({frame,protectedSet}:{frame:number;protectedSet:boolean}){
 return <>{roles.map((role,i)=>{
  const gesture=(['explain','question','shrug','rest'] as const)[(i+Math.floor(frame/30))%4];
  const pose=acting(role,frame,moods[i],gesture,ease(Math.sin(Math.PI*(frame%30)/30)));
  return <g key={role} transform={'translate('+(i%2*532+14)+' '+(Math.floor(i/2)*446+94)+')'}>
   <rect width="520" height="434" rx="18" fill={i%3===0?'#abbbb0':'#e9cda6'}/>
   <svg x="0" y="6" width="520" height="371" viewBox="-219 -34 884 728">
    <Worker role={role} protection={protectedSet?'shop':'none'} {...pose}
     viseme={frame===0?undefined:mouths[(i+Math.floor(frame/4))%8]}/>
   </svg>
   <text x="260" y="416" textAnchor="middle" fontSize="33">{cast[role].name}</text>
  </g>;
 })}</>;
}
function Sheet({page,frame,animateProps}:{page:number;frame:number;animateProps:boolean}){
 if(page<2)return <Cast frame={frame} protectedSet={page===1}/>;
 if(page<4)return <>{places.map((place,i)=><svg key={place} x={i%2*535+19} y={Math.floor(i/2)*600+100} width="505" height="585" viewBox="0 0 1080 1920">
   <Location place={place} view={page===2?'front':'side'} frame={frame} emptyCycle pan={Math.sin(frame/20)*32}/>
 </svg>)}</>;
 if(page===4)return <>{equipment.map((id,i)=><g key={id} transform={'translate(78 '+(i*351+110)+')'}>
  <MachinePair id={id} frame={frame}/></g>)}</>;
 if(page===5)return <>{props.map((id,i)=><g key={id} transform={'translate('+(i%3*355+45)+' '+(Math.floor(i/3)*428+180)+')'}>
   <g transform={'translate(0 '+(animateProps&&id==='defect'?-60*(1-ease(frame/23)):0)+')'}>
    <Prop id={id} progress={animateProps?frame/24:1}/>
   </g>
   <text x="140" y="255" textAnchor="middle" fontSize="29">{world.props[id]}</text>
 </g>)}</>;
 return <>{roles.map((role,i)=><g key={role} transform={'translate(0 '+(i*222+98)+')'}>
   {mouths.map((viseme,j)=><svg key={viseme} x={j*135} width="135" height="180" viewBox="32 0 376 364">
    <Worker role={role} expression="neutral" viseme={viseme}/>
   </svg>)}
   <text x="540" y="210" textAnchor="middle" fontSize="26">{cast[role].name}</text>
  </g>)}</>;
}
const MachinePair=({id,frame}:{id:Equipment;frame:number})=><>
 <g transform="scale(.68)"><Machine id={id} frame={frame} running/></g>
 <g transform="translate(513 0) scale(.68)"><Machine id={id} view="side" frame={frame} running/></g>
</>;
export const LibraryReview=()=>{
 const f=useCurrentFrame();
 if(f>=157)return <V2EndCard pilotFrame={f-157}/>;
 const page=f<7?f:f<67?0:f<97?1:f<127?4:5;
 const frame=f<7?0:f<67?f-7:(f-67)%30;
 return <AbsoluteFill style={{background:'#dfbd98'}}>
  <svg width="1080" height="1920" fontFamily="sans-serif" fontWeight="bold" fill="#302b2b">
   <text x="40" y="65" fontSize="41">{['Состав','Защита','Декорации • прямо','Декорации • сбоку','Оборудование','Реквизит','Артикуляция'][page]}</text>
   <text x="1040" y="65" textAnchor="end" fontSize="28">INDUSTRIAL EMPIRE</text>
   <Sheet page={page} frame={frame} animateProps={f>=7}/><WorkshopGrain/>
  </svg>
 </AbsoluteFill>;
};
