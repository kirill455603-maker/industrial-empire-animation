import {interpolate} from 'remotion';
import story from './warehouse.json';
import {warehouseAt} from './warehouse.mjs';
import spec from './style-probe.json';

const {ink,accent}=spec.palette;
const cream='#fff1cd';
const rim=Array.from({length:12},(_,i)=>[-.5,-.32,-.22,.22,.32].map((step,j)=>{
  const a=(i+step)*Math.PI/6, r=j===2||j===3?126:99;
  return [r*Math.cos(a),r*Math.sin(a)].join(',');
}).join(' ')).join(' ');

const Gear=({x,y,angle,size=1}:{x:number;y:number;angle:number;size?:number})=>
  <g transform={`translate(${x} ${y}) scale(${size}) rotate(${angle})`} stroke={ink} strokeWidth={8} strokeLinejoin="round">
    <polygon points={rim} fill="#60777e" transform="translate(0 10)"/>
    <polygon points={rim} fill="#bbc9c1"/>
    <circle r={79} fill="#779197"/>
    <path d="M-65 -6A66 66 0 0 1 36 -55" fill="none" stroke="#c6d6c9" strokeLinecap="round"/>
    <circle r={48} fill="#c6d6c9"/><circle r={28} fill={ink}/>
  </g>;

const Label=({y,size,children,color=cream}:{y:number;size:number;children:React.ReactNode;color?:string})=>
  <text x={540} y={y} fontSize={size} textAnchor="middle" fontWeight={900} fill={color}>{children}</text>;

const landingX=[324,756,540];
const Rack=({frame}:{frame:number})=>{
  const {count,full,fall}=warehouseAt(frame);
  const bounce=interpolate(frame,[51,55,61],[.8,1.08,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
  const zoom=1+frame*.00065;
  const index=story.arrivals.length-(story.capacity-count);
  return <g transform={`translate(540 920) scale(${zoom}) translate(-540 -920)`}>
    <rect width={1080} height={1920} fill="#335057"/>
    <g fill="none" stroke="#233d44" strokeWidth={50}>
      <path d="M100 0V1100Q100 1200 0 1200M960 0V1240M0 860H1080M0 1680H1080"/>
      <path d="M0 810H1080M0 1620H1080" stroke="#69847f" strokeWidth={10}/>
    </g>
    <path d="M317 633H763L1080 1570H0Z" fill="#ffda91" opacity=".14"/>
    {fall!==null?<Gear x={540+(landingX[index]-540)*fall*fall} y={540+620*fall*fall}
      angle={index*26-90*(1-fall)}/>:null}
    <rect x={115} y={194} width={850} height={411} rx={42} stroke={ink} strokeWidth={18} fill="#829a93"/>
    <rect x={150} y={230} width={780} height={340} rx={25} fill="#192d32"/>
    <Label y={328} size={62}>СКЛАД</Label>
    <Label y={497} size={132} color={full?'#9ae5a7':accent}>{count} / {story.capacity}</Label>
    <path d="M346 607H734L706 710H374Z" stroke={ink} strokeWidth={12} fill="#83938a"/>

    <rect x={332} y={596} width={416} height={93} rx={20} fill="#516b6a" stroke={ink} strokeWidth={14}/>
    <rect x={365} y={628} width={350} height={24} rx={12} fill={full?'#9ae5a7':cream}/>
    <rect x={88} y={1240} width={904} height={472} rx={20} fill="#553f36" stroke={ink} strokeWidth={16}/>
    {[180,350,525,700,888].map((x,i)=><Gear key={x} x={x} y={1270+(i%2)*52} size={.91} angle={i*47}/>)}
    {story.arrivals.map((at,i)=>frame>=at?<Gear key={at} x={landingX[i]}
      y={1160+Math.min(1,(frame-at)/4)*40} angle={i*26+Math.min(6,frame-at)*3}/>:null)}
    <g stroke={ink} strokeWidth={14} fill="#bb8151">
      <path d="M86 1320H994V1700H86Z"/><path d="M86 1440H994M86 1570H994"/>
      <path d="M80 1300H165V1720H80ZM915 1300H1000V1720H915Z" fill="#e1a66d"/>
      <rect x={183} y={1413} width={714} height={171} rx={12} fill={cream}/>
    </g>
    <Label y={1530} size={84} color={ink}>{story.produced}</Label>
    {full?<g transform={`translate(540 894) rotate(-5) scale(${bounce}) translate(-540 -894)`}>
      <rect x={130} y={775} width={820} height={200} rx={26} fill={accent} stroke={ink} strokeWidth={16}/>
      <Label y={911} size={96} color={ink}>ПЛАН 100%</Label>
    </g>:null}
  </g>;
};

const Order=({frame}:{frame:number})=>{
  const {stamped}=warehouseAt(frame);
  const zoom=interpolate(frame,[story.orderStart,story.reaction],[.94,1.03]);
  const scale=interpolate(frame-story.stamp,[0,3,7],[1.02,.92,.975],{extrapolateRight:'clamp'});
  return <>
    <rect width={1080} height={1920} fill="#ab7750"/>
    {[210,537,877,1211,1570].map(y=><path key={y} d={`M0 ${y}l1080 -24`} stroke="#815237" strokeWidth={12}/>)}
    <g transform={`translate(540 920) scale(${zoom}) rotate(-4) translate(-540 -920)`}>
      <rect x={97} y={271} width={920} height={1360} fill="#67462f"/>
      <rect x={80} y={242} width={920} height={1360} fill={cream} stroke={ink} strokeWidth={12}/>
      <Label y={419} size={89} color={ink}>ЗАКАЗ № 17</Label>
      <rect x={140} y={490} width={800} height={465} fill="#34647b"/>
      <g fill="none" stroke="#c5e1dc">
        {Array.from({length:16},(_,i)=><path key={i} d={`M${140+i*50} 490v465 M140 ${490+i*30}h800`} opacity=".24" strokeWidth={2}/>)}
        <path d="M210 670H345V614H636V646H799V671H870V773H799V798H636V830H345V774H210Z" strokeWidth={10}/>
        <path d="M345 614V830M636 614V830M799 646V798M210 862V919M870 862V919M210 895H870" strokeWidth={5}/>
        <path d="M163 722H917" strokeDasharray="35 14 5 14" strokeWidth={4}/>
      </g>
      <Label y={1103} size={88} color={ink}>{story.ordered} · {story.capacity} ШТ.</Label>
      <path d="M178 1170H902M178 1310H902M178 1450H902" stroke="#b9ac8e" strokeWidth={5}/>
      {stamped?<g transform={`translate(540 1350) rotate(10) scale(${scale}) translate(-540 -1350)`}>
        <rect x={151} y={1184} width={778} height={318} rx={18} fill="#ffeace" stroke="#b13228" strokeWidth={18}/>
        <Label y={1297} size={62} color="#b13228">НА СКЛАДЕ</Label>
        <Label y={1422} size={87} color="#b13228">0 ВАЛОВ</Label>
      </g>:null}
    </g>
  </>;
};

export const WarehouseCut=({frame}:{frame:number})=>{
  const {shot}=warehouseAt(frame);
  if(shot==='warehouse')return <Rack frame={frame}/>;
  if(shot==='order')return <Order frame={frame}/>;
  return null;
};
