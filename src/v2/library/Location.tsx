import type {ReactNode} from 'react';
import {Machine,type Equipment,type View} from './Machines';
import {Prop} from './Props';
import world from './world.json';
export type Place=keyof typeof world.locations;

const ink='#455452', butter='#f2d394', cream='#f3dfb2';
const Plaque=({label}:{label:string})=><g>
 <rect x="82" y="221" width="916" height="130" rx="15" fill="#354746" stroke="#283633" strokeWidth="9"/>
 <path d="M108 238H971M108 334H971" stroke="#ce9650" strokeWidth="5"/>
 <text x="540" y="305" textAnchor="middle" fontSize="57" fontWeight="900" fontFamily="sans-serif" letterSpacing="2" fill={cream}>{label.toUpperCase()}</text>
</g>;
function Exterior({side}:{side:boolean}){
 return <g stroke={ink} strokeWidth="10" strokeLinejoin="round">
 <rect x="-140" width="1360" height="1920" fill="#a8bfbb" stroke="none"/>
 <circle cx={side?842:270} cy="472" r="205" fill="#f3d9a1" stroke="none"/>
 {[157,363,821].map((x,i)=><g key={x} transform={'translate('+(side?1040-x:x)+' '+(i*67)+')'}>
  <path d="M-50 919L-26 391H26L50 919Z" fill="#a76549"/><path d="M-29 442H29M-32 520H32" stroke="#eddabc" strokeWidth="33"/>
  <rect x="-35" y="378" width="70" height="28" fill="#775443"/>
 </g>)}
 <path d={side?'M-100 659L1060 824V1438H-100Z':'M-90 844L306 685V817L637 684V816L983 689V785H1170V1438H-90Z'} fill="#b97150"/>
 {Array.from({length:6},(_,i)=><g key={i} transform={'translate('+(i*210-60)+' '+(side?775+i*31:890)+')'}>
 <rect width="146" height="321" rx="8" fill={cream}/><path d="M73 0V321M0 166H146" fill="none"/></g>)}
 <path d="M-90 1331H1170V1990H-90Z" fill="#7e8b81"/>
 </g>;
}
function Hall({place,side}:{place:Place;side:boolean}){
 const office=place==='accounts', width=side?260:466;
 return <g stroke={ink} strokeWidth="10" strokeLinejoin="round">
  <rect x="-120" y="-70" width="1300" height="2000" fill={office?'#ddbb90':place==='quality'?'#bccfbe':'#9eada4'}/>
  <path d="M-100 927H1200V1400H-100Z" fill={office?'#937761':'#718781'}/>
  {Array.from({length:side?5:3},(_,i)=><g key={i} transform={'translate('+((width+65)*i+(side?-190:40))+' '+(side?381+i*42:410)+')'}>
    <rect width={width} height={411-i*(side?38:0)} rx="8" fill="#dfd5ae"/>
    <path d={'M'+width/2+' 0V'+(411-i*(side?38:0))+' M0 180H'+width} fill="none"/>
    <path d="M35 32L140 137M105 30L172 94" stroke="#fff1d2" opacity=".65"/>
   </g>)}
  <path d="M-100 100H1200M-100 894H1200" fill="none" strokeWidth="35"/>
  {!office&&<path d="M-50 105L75 190L220 105L365 190L510 105L655 190L800 105L945 190L1090 105" fill="none" strokeWidth="21"/>}
  <path d="M-110 1360H1200V1960H-110Z" fill="#99a098"/>
  <path d={side?'M34 1360L-190 1650M351 1360L-10 1920M720 1360L530 1920':'M410 1360L-80 1855M663 1360L1155 1855'} stroke="#667974"/>
 </g>;
}
function Middle({place,view,frame,running}:{place:Place;view:View;frame:number;running:boolean}){
 const side=view==='side';
 if(place==='yard')return <g stroke={ink} strokeWidth="12">
  <path d={side?'M387 850L1044 927V1360H387Z':'M233 793H844V1360H233Z'} fill="#d0a063"/>
  <rect x={side?563:325} y="952" width={side?296:430} height="412" fill="#526961"/>
  <path d={side?'M711 959V1356':'M540 957V1356'} stroke="#a8ab99"/>
  <path d="M-30 1399H1110" stroke={butter} strokeWidth="23"/>
 </g>;
 if(place==='warehouse')return <g stroke={ink} strokeWidth="14">
  {[0,1,2].map(row=><g key={row} transform={'translate('+(side?70*row:0)+' '+(467+row*313)+')'}>
   {[0,1,2,3].map(i=><g key={i} transform={'translate('+(i*315-68)+' 0)'}>
    <Prop id={row===0&&i===1?'blank':'crate'}/><g transform="translate(0 125) scale(1 .8)"><Prop id="pallet"/></g>
   </g>)}
   <path d="M-160 251H1200" strokeWidth="37"/><path d="M-160 249H1200" stroke="#de9e50" strokeWidth="16"/>
  </g>)}
  <path d={side?'M-10 400L178 1398M740 400L928 1398':'M34 402V1394M574 402V1394M1046 402V1394'} fill="none" strokeWidth="34"/>
 </g>;
 if(place==='machining'||place==='assembly'){
  const positions=place==='assembly'?[[112,641,1.42],[185,351,1.1]]:[[32,516,.95],[517,640,.9],[126,900,1.02]];
  return <g>{world.placement[place].map((id,i)=>{
   const [x,y,s]=positions[i];return <g key={id} transform={'translate('+(side?1080-x-600*s:x)+' '+y+') scale('+s+')'}>
    <Machine id={id as Equipment} view={view} frame={frame} running={running}/>
   </g>;
  })}</g>;
 }
 return <g stroke={ink} strokeWidth="10" transform={side?'translate(1080 0) scale(-1 1)':undefined}>
  <rect x="67" y="590" width="378" height="777" rx="10" fill={place==='accounts'?'#8a6150':'#748885'}/>
  {[660,882,1104].map(y=><g key={y} transform={'translate(91 '+y+')'}>
   <rect width="330" height="170" fill={place==='accounts'?'#c08c63':'#b2c0b9'}/><path d="M108 55H222" strokeWidth="18"/>
  </g>)}
  <g transform="translate(546 527) scale(1.7)"><Prop id={place==='accounts'?'bills':'drawing'}/></g>
  <path d="M790 1340V1040L925 938L774 857" fill="none" strokeWidth="18"/>
  <path d="M626 941Q632 777 783 853L806 941Z" fill={butter}/>
 </g>;
}
export function Location({place,view='front',frame=0,pan=0,emptyCycle=false,children,items}:{
 place:Place;view?:View;frame?:number;pan?:number;emptyCycle?:boolean;children?:ReactNode;items?:ReactNode}){
 if(!Object.hasOwn(world.locations,place)||!world.views.includes(view)||!Number.isFinite(pan)||Math.abs(pan)>40)throw Error('Invalid set');
 if(emptyCycle&&children)throw Error('Occupied shot cannot start machines');
 const side=view==='side';
 return <>
 <g transform={'translate('+pan*.25+' 0)'}>{place==='yard'?<Exterior side={side}/>:<Hall place={place} side={side}/>}</g>
 <g transform={'translate('+pan*.55+' 0)'}><Middle place={place} view={view} frame={frame} running={emptyCycle}/></g>
 <Plaque label={world.locations[place]}/>
 {children}
 <g transform={'translate('+pan+' 0)'} stroke={ink} strokeWidth="11">
 {place==='yard'?<>
  <path d="M-60 1575H1140V1940H-60Z" fill="#667973"/>
  <path d="M-55 1610H1140" stroke={butter} strokeWidth="35" strokeDasharray="98 56"/>
 </>:<>
  <path d="M-55 1386H1135V1940H-55Z" fill={place==='accounts'?'#99644a':'#967655'}/>
  <path d="M-55 1386H1135V1461H-55Z" fill="#cea273"/>
  <path d="M30 1515H1050M30 1840H1050" stroke="#674e3e" opacity=".5"/>
 </>}
 {items}
 </g>
 </>;
}
