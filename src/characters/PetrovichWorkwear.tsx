import {garmentGeometry,pelvisGeometry,profileHipGeometry,trouserGeometry} from './petrovich-garment.mjs';
type View='front'|'side';
const ink='#292832';
export const PetrovichGarment=({kind,joint,distal,bend,far,foot=0}:{kind:'arm'|'leg';joint:number[];distal:number[];bend:number;far:boolean;foot?:number})=>{
 const arm=kind==='arm',g=garmentGeometry(kind,joint,distal,bend),w=g.width;
 const color=arm?(far?'#465b68':'#657e8c'):(far?'#465b68':'#526b79');
 const light=far?'#70828c':'#91a0a5';
 const x=joint[0],y=joint[1],b=distal[1];
 if(!arm){
  const fabric=trouserGeometry(joint,distal,bend,foot);
  return <svg viewBox="-180 -55 360 330" width={360} height={330} style={{position:'absolute',left:-180,top:-55,overflow:'visible',zIndex:0}} aria-hidden="true">
   <path d={fabric.path} fill={color} stroke={ink} strokeWidth={4} strokeLinejoin="round"/>
   <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d={`M${x*.43-12} ${y*.43} Q${x*.63-14} ${y*.63} ${x*.85-15} ${y*.85}`} stroke={light} strokeWidth={2}/>
    <path d={`M${x*.44+12} ${y*.44} Q${x*.61+16} ${y*.61} ${x*.82+15} ${y*.82}`} stroke="#354b59" strokeWidth={2.5} opacity=".7"/>
    <g transform={`translate(${x} ${y}) rotate(${bend})`}>
     <path d={`M-12 22 Q-15 ${b*.43} -11 ${b-24}`} stroke={light} strokeWidth={2.5} opacity=".8"/>
     <path d={`M13 25 Q16 ${b*.55} 12 ${b-24}`} stroke="#354b59" strokeWidth={2.5}/>
     <g transform={`translate(${distal[0]} ${distal[1]}) rotate(${foot})`}>
      <path d="M-17 -9 Q0 -5 17 -9" stroke="#354b59" strokeWidth={2}/>
     </g>
    </g>
   </g>
  </svg>;
 }
 return <svg viewBox="-180 -55 360 330" width={360} height={330} style={{position:'absolute',left:-180,top:-55,overflow:'visible',zIndex:0}} aria-hidden="true">
  <g fill="none" strokeLinecap="round" strokeLinejoin="round">
   <path d={g.path} stroke={ink} strokeWidth={w+4}/>
   <path d={g.path} stroke={color} strokeWidth={w}/>
   <path d={arm?`M${x*.16-w*.27} ${y*.16} Q${x*.5-w*.31} ${y*.5} ${x*.85-w*.27} ${y*.85}`:`M${x*.43-w*.23} ${y*.43} Q${x*.63-w*.26} ${y*.63} ${x*.85-w*.29} ${y*.85}`} stroke={light} strokeWidth={arm?2.5:2}/>
   <path d={arm?`M${x*.22+w*.26} ${y*.22} Q${x*.55+w*.32} ${y*.55} ${x*.8+w*.27} ${y*.8}`:`M${x*.44+w*.22} ${y*.44} Q${x*.61+w*.29} ${y*.61} ${x*.82+w*.28} ${y*.82}`} stroke="#354b59" strokeWidth={arm?3:2.5} opacity=".7"/>
   <g transform={`translate(${x} ${y}) rotate(${bend})`}>
    <path d={`M${-w*.27} 9 Q${-w*.31} ${b*.43} ${-w*.23} ${b-19}`} stroke={light} strokeWidth={2.5} opacity=".8"/>
    <path d={`M${w*.27} 12 Q${w*.32} ${b*.55} ${w*.23} ${b-19}`} stroke="#354b59" strokeWidth={3}/>
    <path d={`M${-w*.19} ${b-24} Q0 ${b-20} ${w*.19} ${b-25}`} stroke={light} strokeWidth={2}/>
    <g transform={`translate(${distal[0]} ${distal[1]})`}>
     {arm?<g>
      <path d={`M${-w/2+1} -17 Q0 -13 ${w/2-1} -17 L${w/2-1} 1 Q0 6 ${-w/2+1} 1Z`} fill="#4d6574" stroke={ink} strokeWidth={2.5}/>
      <path d={`M${-w/2+5} -5 Q0 -1 ${w/2-5} -5`} stroke={light} strokeWidth={1.6}/>
     </g>:<path d={`M${-w/2+4} -7 Q0 -3 ${w/2-4} -7`} stroke="#354b59" strokeWidth={2.2}/>}
    </g>
   </g>
  </g>
 </svg>;
};
// Draw this in the torso stacking context between the far and near thighs.
export const PetrovichFarHip=({angle}:{angle:number})=>{
 const g=profileHipGeometry('left',angle);
 return <svg viewBox="-180 -280 360 620" width={360} height={620} style={{position:'absolute',left:-180,top:-280,overflow:'visible',zIndex:g.zIndex}} aria-hidden="true">
  <path d={g.fill} fill={g.color}/>
  <path d={g.outline} fill="none" stroke={ink} strokeWidth={4} strokeLinecap="butt" strokeLinejoin="round"/>
 </svg>;
};
export const PetrovichWorkwear=({view,rightAngle,leftAngle,lean=0,breath={x:1,y:1}}:{view:View;rightAngle:number;leftAngle:number;lean?:number;breath?:{x:number;y:number}})=>{
 const front=view==='front',g=front?pelvisGeometry('front',rightAngle,leftAngle):profileHipGeometry('right',rightAngle);
 return <svg viewBox="0 0 360 620" width={360} height={620} style={{position:'absolute',left:-180,top:-280,overflow:'visible',zIndex:0}} aria-hidden="true">
  <g transform="translate(180 280)" strokeLinecap="round" strokeLinejoin="round">
   <path d={g.fill} fill="#526b79"/>
   <path d={g.outline} fill="none" stroke={ink} strokeWidth={4} strokeLinecap="butt"/>
   <path d={front?'M-57 77 Q-52 90 -35 93 M55 77 Q49 90 32 93 M-2 82 L-2 91 Q0 95 5 96':'M21 78 Q34 82 39 91'} fill="none" stroke="#354b59" strokeWidth={2.5}/>
  </g>
  <g transform={front?`translate(180 352) rotate(${lean}) scale(${breath.x} ${breath.y}) translate(-180 -352)`:`rotate(${lean} 180 352)`} stroke={ink} strokeWidth={3.5} strokeLinejoin="round" strokeLinecap="round">
   {front?<g>
    <path d="M151 215 Q113 218 91 240 L100 347 Q179 367 259 347 L267 242 Q239 220 208 215 L180 237Z" fill="#667e8c"/>
    <path d="M151 216 L135 246 168 252 180 237 192 252 226 246 208 216" fill="#91a0a5"/>
    <path d="M180 238 L180 352 M110 326 Q130 334 150 330 M211 330 Q235 334 250 326" fill="none" stroke="#3f5664"/>
    <path d="M117 260 L156 262 155 296 118 294Z M202 262 L242 260 241 294 203 296Z" fill="#78909c"/>
    <path d="M119 270 L155 272 M203 272 L240 270 M124 287 L143 285 M215 284 L234 286" stroke="#a8b2ae" strokeWidth={2}/>
    <path d="M111 341 Q180 351 248 341 L250 355 Q180 366 108 355Z" fill="#455765"/>
    <path d="M171 345 L190 345 190 357 171 357Z" fill="#c2b8a0"/>
   </g>:<g>
    <path d="M161 214 Q127 220 117 248 L125 346 Q184 362 240 347 L237 259 Q231 232 209 215 L193 240Z" fill="#667e8c"/>
    <path d="M162 215 L149 244 177 254 192 239 209 215" fill="#91a0a5"/>
    <path d="M225 256 L233 329 M126 328 Q148 337 166 330" fill="none" stroke="#3f5664"/>
    <path d="M198 262 L231 261 230 295 199 296Z" fill="#78909c"/>
    <path d="M202 271 L229 270 M205 286 L223 285" stroke="#a8b2ae" strokeWidth={2}/>
    <path d="M126 341 Q183 352 239 341 L240 355 Q181 367 126 355Z" fill="#455765"/>
   </g>}
  </g>
 </svg>;
};
export const PetrovichBootDetail=({view,left,far}:{view:View;left:boolean;far:boolean})=>{
 const front=view==='front',from=front&&left?-45:front?-22:-29,to=front&&left?20:front?43:58;
 return <svg viewBox="-90 -12 180 65" width={180} height={65} style={{position:'absolute',left:-90,top:-12,overflow:'visible',zIndex:1}} aria-hidden="true">
  <g fill="none" strokeLinecap="round" strokeLinejoin="round">
   <path d={`M${from} 35 Q${(from+to)/2} 38 ${to} 35`} stroke="#22272c" strokeWidth={4}/>
   <path d={front&&left?'M-42 25 Q-28 18 -13 22':front?'M13 21 Q28 20 40 27':'M25 19 Q42 20 52 27'} stroke={far?'#667379':'#858e8b'} strokeWidth={2.2}/>
   <path d="M-10 12 L8 15 M-11 18 L7 21" stroke="#22272c" strokeWidth={2.3}/>
  </g>
 </svg>;
};
