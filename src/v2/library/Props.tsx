import world from './world.json';
import {ease} from './acting.mjs';
import {crateLidTransform} from './contact.mjs';

export type Item=keyof typeof world.props;
const steel='#b4c8c8', rim='#657d80',gold='#e4a948';
const Wheel=({x}:{x:number})=><g><circle cx={x} cy="148" r="20" fill="#404441"/><circle cx={x} cy="148" r="8" fill={steel}/></g>;

// Each item occupies 280 by 180 local units. Progress is normalized, with no global clock.
export function Prop({id,progress=1}:{id:Item;progress?:number}){
 const t=ease(progress);
 const part=id==='defect';
 const art={
  blank:<><path d="M47 36H226Q277 99 226 142H47" fill={steel}/><ellipse cx="47" cy="89" rx="33" ry="53" fill={rim}/><path d="M90 59H217" stroke="#f8ecd5"/></>,
  shaft:<Shaft/>,defect:<Shaft wrong={part}/>,
  crate:<>
   <path d="M20 74L51 39H231L260 74Z" fill="#64432e"/>
   {[65,137,205].map(x=><circle key={x} cx={x} cy="65" r="27" fill={steel}/>)}
   <rect x="20" y="71" width="240" height="99" rx="6" fill="#b8814d"/>
   <path d="M20 116H260M48 71v99M229 71v99" stroke="#775534"/>
   <rect x="101" y="91" width="80" height="46" fill="#edd6a6"/>
   <path d="M116 107h43m-43 14h24" strokeWidth="4"/>
   <g transform={crateLidTransform(t)}>
   <rect x="12" y="36" width="256" height="40" rx="5" fill="#d79e60"/><path d="M51 40v31M225 40v31" stroke="#986438"/></g>
  </>,
  pallet:<>{[20,119,216].map(x=><rect key={x} x={x} y="104" width="42" height="44" fill="#a96f43"/>)}<path d="M9 99L58 35H222L271 99V119H9Z" fill="#dea763"/><path d="M9 99H271M41 57H238M25 79H254M9 150H271" fill="none"/></>,
  cart:<><Wheel x={58}/><Wheel x={218}/><path d="M9 21H40V112H263V132H23V42H9Z" fill={gold}/><path d="M72 110V39H242V110M72 75H241" fill={rim}/></>,
  panel:<><rect x="12" y="15" width="256" height="150" rx="14" fill={rim}/><rect x="36" y="34" width="203" height="49" rx="4" fill="#344849"/><path d="M53 62h20m15 0h19" stroke="#a9c5a0"/>{['#c4c6a9',gold,'#c24b37'].map((c,i)=><circle key={c} cx={63+i*73} cy="121" r={i===2?26:18} fill={c}/>)}</>,
  watch:<><path d="M15 66H265V117H15Z" fill="#8a603e"/><circle cx="140" cy="90" r="73" fill={rim}/><circle cx="140" cy="90" r="59" fill="#fff1cd"/><path d="M140 47V90L178 107" fill="none"/><path d="M140 90l-42 18" stroke="#a64134" strokeWidth="4"/></>,
  drawing:<g transform={'translate('+((1-t)*122)+' 0) scale('+(0.13+.87*t)+' 1)'}>
   <rect x="14" y="12" width="251" height="157" fill="#42697b" rx="3"/>
   <path d="M34 79H91V57H174V79H242V111H174V133H91V111H34ZM34 60V35H242V60M118 36l-11 -7m11 7l-11 7M35 95H242" stroke="#e6f4ea" strokeWidth="4" fill="none"/>
   <path d="M18 10V170M261 10V170" stroke={steel} strokeWidth="16"/>
  </g>,
  caliper:<><path d="M19 18L41 40V60H265V85H41V153L17 117Z" fill={steel}/><path d="M123 18L100 41V56H84V101H104V154L123 120V100H150V54H123Z" fill="#dae0d4"/>{Array.from({length:9},(_,i)=><path key={i} d={'M'+(157+i*11)+' 64v10'} strokeWidth="3"/>)}</>,
  bills:<><rect x="43" y="33" width="206" height="134" fill="#c99972"/><rect x="26" y="12" width="210" height="141" fill="#fff2cf"/><path d="M47 36H129M47 61H206M47 83H206M47 105H206M167 50V131" stroke={rim} strokeWidth="4"/><circle cx="184" cy="112" r="26" fill="none" stroke="#ae4d36"/></>,
  calculator:<><rect x="53" y="8" width="173" height="163" rx="9" fill="#485151"/><rect x="70" y="24" width="139" height="40" rx="4" fill="#bfc6a3"/>{Array.from({length:12},(_,i)=><rect key={i} x={71+i%4*36} y={79+Math.floor(i/4)*27} width="27" height="20" rx="4" fill={i%4===3?gold:'#f3e5cf'} strokeWidth="3"/>)}</>,
 };
 return <g stroke="#312e2b" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">{art[id]}</g>;
}
function Shaft({wrong=false}:{wrong?:boolean}){
 return <><rect x="14" y="69" width="252" height="46" rx="8" fill={steel}/>
 {wrong?<path d="M94 21H185L219 92L185 162H94L60 92Z" fill="#c48557"/>:<rect x="87" y="38" width="95" height="105" rx="8" fill={rim}/>}
 <path d="M105 60H162" stroke="#e6e2cb"/></>;
}
