import {Lathe} from '../Workshop';
import world from './world.json';
export type Equipment=keyof typeof world.machines;
export type View='front'|'side';
const steel='#b1c0b9', gold='#e6ac50', base='#738e82';
const Wheel=({x,y,angle}:{x:number;y:number;angle:number})=><g transform={'translate('+x+' '+y+') rotate('+angle+')'}>
 <circle r="39" fill={steel}/><path d="M-31 0H31M0 -31V31"/><circle r="8" fill={base}/>
</g>;

// Local box 600 × 480. Declarative, bounded motion; static whenever a person is near.
export function Machine({id,view='front',frame=0,running=false}:{id:Equipment;view?:View;frame?:number;running?:boolean}){
 if(!Object.hasOwn(world.machines,id)||!Number.isInteger(frame)||frame<0)throw Error('Invalid machine');
 const side=view==='side', angle=running?frame*5:0;
 const stroke=(1-Math.cos(angle*Math.PI/180))/2;
 const x=side?172:78,w=600-2*x;
 const cross=id==='press'||id==='vertical';
 const lathe=id==='lathe',crane=id==='crane';
 return <g stroke="#364b46" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" fill={base}>
 {crane?<g fill={gold}>
   <path d={side?'M170 27H420V104H170Z':'M22 27H578V104H22Z'}/>
   <path d={side?'M173 38L242 94L313 38L408 94':'M27 93L123 39L214 94L313 39L398 94L490 39L572 93'} fill="none"/>
   <g transform={'translate('+(side?281:159+255*stroke)+' 0)'}>
   <rect x="-70" y="81" width="140" height="72" rx="8" fill={base}/><path d="M-26 154V298M26 154V298"/>
   <path d="M-55 284H55L28 350H-28Z"/><path d="M0 350V377C-59 407 18 452 35 396" fill="none" strokeWidth="22"/>
   </g>
  </g>:lathe&&!side?<g transform="translate(-6 110) scale(.61 .73)">
   <Lathe/><Wheel x={534} y={270} angle={angle}/>
   <rect x="260" y="87" width="181" height="151" rx="18" fill="#d9eae8" fillOpacity=".42"/>
  </g>:<>
  <path d={'M'+(x-22)+' 415h'+(w+44)+'v41H'+(x-22)+'Z'} fill="#556961"/>
  {id!=='mill'&&<rect x={x} y={lathe?162:48} width={cross&&!side?80:w} height={lathe?255:369} rx="10"/>}
  {cross&&<>
   <rect x={x+w-79} y="43" width="79" height="373" rx="9"/>
   <rect x={x-12} y="34" width={w+24} height="77" rx="10" fill={id==='press'?gold:base}/>
   <rect x={x+30} y="328" width={w-60} height="84" rx="5" fill="#4a625e"/>
   {id==='vertical'?<>
    <ellipse cx="300" cy="324" rx={side?101:181} ry="35" fill={steel}/>
    <g transform={'translate('+(side?223:210+105*stroke)+' 110)'}><rect width="91" height="119" rx="5"/><path d="M18 121H70V170H18Z" fill={steel}/></g>
   </>:<>
    <path d="M255 118H345V212H255Z" fill={steel}/>
    <g transform={'translate(0 '+stroke*65+')'}><rect x="268" y="130" width="64" height="88" fill={steel}/><rect x={x+60} y="212" width={w-120} height="44" rx="5" fill={gold}/></g>
   </>}
  </>}
  {id==='mill'&&<>
   <path d={side?'M303 351V55H455V421H201V350Z':'M164 77H438V392H164Z'} fill="#59766b"/>
   <rect x={side?112:207} y="33" width={side?301:186} height="103" rx="9"/>
   <path d={side?'M133 133H217V207H133Z':'M255 133H345V207H255Z'} fill={steel}/>
   <g transform={'translate('+(side?0:stroke*69-35)+' 0)'}>
    <rect x={side?107:69} y="246" width={side?241:462} height="48" rx="5" fill={steel}/>
    <rect x={side?173:207} y="294" width="169" height="106"/><Wheel x={side?226:291} y={348} angle={angle}/>
   </g>
  </>}
  {lathe&&<><rect x="140" y="100" width="322" height="157" rx="24"/><Wheel x={300} y={183} angle={angle}/><path d="M205 309H395M205 337H395M205 365H395"/></>}
  </>}
  {!crane&&!lathe&&<g><rect x={x-17} y="130" width="72" height="117" rx="6" fill="#415854"/>
   <circle cx={x+19} cy="163" r="13" fill={running?gold:steel}/><circle cx={x+19} cy="211" r="13" fill="#ba6950"/></g>}
  <rect x="224" y={crane?43:412} width="152" height="44" rx="6" fill="#ece0be" strokeWidth="5"/>
  <text x="300" y={crane?75:445} textAnchor="middle" fill="#32413a" stroke="none" fontFamily="sans-serif" fontSize="31" fontWeight="bold">{id==='press'?'ПРЕСС':crane?'КРАН':world.machines[id]}</text>
 </g>;
}
