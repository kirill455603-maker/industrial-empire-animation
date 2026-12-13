import cast from './library/cast.json';
import {Hair,Clothes,Details,type Role,type Protection} from './library/Costume';
import {speechForms,mouthOffsetY,type Viseme} from './library/acting.mjs';
import {AbsoluteFill} from 'remotion';
import spec from './style-probe.json';
import {expressionFor,EXPRESSION_IDS,type ExpressionId} from './expression-model.mjs';
import {MOUTHS,type PerformancePose,type GestureId} from './performance.mjs';

import {shoulderTransform,type ArmSide} from './shoulders.mjs';

import {armGeometry,BODY_WIDTH} from './arm-geometry.mjs';
import {contactArmGeometry,type LeftContact} from './library/contact.mjs';

const ink=spec.palette.ink;
const Arm=({side,angle,gesture,cloth,skin,contact}:{side:ArmSide;angle:number;gesture:GestureId;cloth:string;skin:string;contact?:LeftContact})=>{
 const g=contact?contactArmGeometry(contact.target,contact.blend):armGeometry(side,angle,gesture);
 return <g transform={shoulderTransform(side,contact?0:angle)}>
 <path d={g.path} fill="none" stroke={ink} strokeWidth={69} strokeLinecap="round" strokeLinejoin="round"/>
 <path d={g.path} fill="none" stroke={cloth} strokeWidth={56} strokeLinecap="round" strokeLinejoin="round"/>
 <g transform={`translate(${g.wrist.x} ${g.wrist.y}) rotate(${g.bend})`}>
 <path d="M-25 12 L20 12 Q31 17 26 32 Q23 45 9 49 L-11 49 Q-27 46 -30 32 L-32 22 Q-32 16 -25 12Z" fill={skin}/>
 <path d="M17 25 Q8 21 5 35 M-13 35v8 M-4 36v9" fill="none" strokeWidth={3.5}/>
 <path d="M-30 -9 Q0 -4 30 -9 L30 13 Q0 20 -30 13Z" fill={cloth} strokeWidth={5}/>
 </g>
 </g>;
};
export const Worker=({older=false,expression,motion,role,protection='none',viseme,ironic=false,leftContact}:{leftContact?:LeftContact;role?:Role;protection?:Protection;viseme?:Viseme;ironic?:boolean;older?:boolean;expression?:ExpressionId;motion?:PerformancePose})=>{
 const profile=role?cast[role]:null;
 const custom=role&&role!=='dima'&&role!=='petrovich'?role:null;
 if(role)older=role==='petrovich';
 const base=expression||motion?expressionFor(older?'petrovich':'dima',(motion?.expression??expression)!):null;
 const shape=viseme?speechForms[viseme]:motion?.mouth?MOUTHS[motion.mouth]:null;
 const e=base?{...base,...(ironic?{leftBrow:'M119 136 Q148 106 178 140',mouth:'M178 275 Q235 287 260 258',teeth:false,mouthFill:false}:{}),...shape}:null;
 const blink=motion?.blink??1;
 const mouthY=mouthOffsetY(role);
 const mouthTransform=mouthY?`translate(0 ${mouthY})`:undefined;
 const cloth=profile?.cloth??(older?'#687c72':'#587d93'),skin=profile?.skin??(older?'#d8a580':'#efbb95');
 return <g stroke={ink} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" transform={motion?`translate(0 ${motion.bob}) rotate(${motion.bodyTilt} 225 650)`:undefined}>
 <g transform={`translate(223 0) scale(${profile?.width??BODY_WIDTH[older?'petrovich':'dima']} 1) translate(-223 0)`}>
 <path d={older?"M112 343 Q136 328 171 330 L278 329 Q313 331 335 349 Q355 380 348 459 L363 650 Q224 681 85 650 L99 462 Q96 383 112 343Z":"M112 343 Q136 328 171 330 L278 329 Q313 331 335 349 Q355 380 345 459 L344 650 Q224 676 104 650 L102 462 Q96 383 112 343Z"} fill={cloth}/>
 <Arm side="left" contact={leftContact} angle={motion?.leftArm??0} gesture={motion?.gesture??"rest"} cloth={role==='semenych'?'#879287':cloth} skin={skin}/>
 <Arm side="right" angle={motion?.rightArm??0} gesture={motion?.gesture??"rest"} cloth={role==='semenych'?'#879287':cloth} skin={skin}/>
 {custom?<Clothes role={custom}/>:<><path d="M164 331 L221 395 L282 331 M220 396 L223 650" fill="none"/>
 <path d="M160 465 L204 469 L204 518 L160 514Z M247 469 L289 465 L290 514 L247 518Z" fill={older?'#52655e':'#476a81'} strokeWidth={4}/></>}
 </g>
 <path d="M177 300 L176 345 Q222 366 263 341 L265 299" fill={skin}/>
 <g transform={motion?`rotate(${motion.headTilt} 220 320)`:undefined}>
 <path d="M88 173 Q57 160 60 196 Q66 232 94 222 M353 165 Q381 154 384 188 Q380 215 354 220" fill={skin}/>
 <path d="M91 125 Q103 65 212 56 Q331 52 351 127 L355 232 Q344 302 278 326 Q220 349 157 319 Q90 294 83 230Z" fill={skin}/>
 {custom?<Hair role={custom} covered={protection!=='none'}/>:older?<g><path d="M85 165 Q72 74 157 57 Q242 35 324 76 Q346 87 354 139 L332 153 Q311 99 261 107 Q205 80 153 112 L115 154Z" fill="#a9a59a"/><path d="M96 143 Q135 94 203 91 M106 157 Q141 111 204 107" fill="none" stroke="#e0d9c8" strokeWidth={4}/></g>:<path d="M83 171 L70 113 L96 116 L89 79 L129 85 L144 40 L176 61 L211 29 L238 57 L281 36 L289 64 L338 59 L329 87 L363 106 Q327 133 291 110 Q249 93 214 119 Q163 145 121 132 L107 175Z" fill="#69503b"/>}
 {e?<g>
 {([153,265] as const).map((cx,i)=>{const cy=i===0?189:184;return blink<.12?<path key={cx} d={`M${cx-30} ${cy} Q${cx} ${cy+6} ${cx+30} ${cy}`} fill="none" strokeWidth={5}/>:<g key={cx} transform={blink===1?undefined:`translate(0 ${cy}) scale(1 ${blink}) translate(0 ${-cy})`}><ellipse cx={cx} cy={cy} rx={i===0?33:32} ry={e.eyeHeight} fill="#fff5e3"/><ellipse cx={cx+e.pupilX} cy={cy+e.pupilY} rx={e.pupilWidth} ry={e.pupilHeight} fill={ink} stroke="none"/></g>})}
 <path d={e.leftBrow+' '+e.rightBrow} fill="none" strokeWidth={12}/></g>:<>
 <g fill="#fff5e3">
 {older?<><path d="M121 177 Q148 165 179 176 L176 205 Q151 227 124 201Z"/><path d="M237 176 Q269 165 302 176 L295 201 Q269 226 240 203Z"/></>:<><ellipse cx="153" cy="189" rx="33" ry="38"/><ellipse cx="265" cy="184" rx="32" ry="38"/></>}
 </g>
 <g fill={ink} stroke="none"><ellipse cx={older?164:164} cy="190" rx="10" ry="14"/><ellipse cx="275" cy="185" rx="10" ry="14"/></g>
 <path d={older?'M118 160 Q152 148 179 160 M237 153 Q269 145 302 160':'M121 143 L178 154 M238 150 L294 135'} fill="none" strokeWidth={12}/>
 </>}
 <path d="M213 180 Q200 215 227 225 Q239 222 242 215" fill="none" strokeWidth={5}/>
 {e?<g transform={mouthTransform}>
 {older?<><g transform="translate(0 13) scale(1 .96)"><path d={e.mouth} fill={e.mouthFill?'#533533':'none'} strokeWidth={5}/>{e.teeth?<path d="M182 260 Q220 278 254 251 L250 268 Q220 281 187 271Z" fill="#fff3df" stroke="none"/>:null}</g><path d="M169 240 Q187 222 214 237 Q240 224 270 242 Q247 260 214 250 Q187 262 169 240Z" fill="#81796c"/></>:<><path d={e.mouth} fill={e.mouthFill?'#533533':'none'} strokeWidth={5}/>{e.teeth?<path d="M176 253 Q220 270 257 247 L252 267 Q219 278 184 267Z" fill="#fff3df" stroke="none"/>:null}</>}
 </g>:<>
 {older?<><path d="M169 247 Q187 229 214 244 Q240 231 270 249 Q247 272 214 259 Q187 271 169 247Z" fill="#81796c"/><path d="M183 282 Q221 289 256 277" fill="none" strokeWidth={5}/><path d="M124 233 l12 6 M283 230 l13 -5 M147 302 l12 4" fill="none" stroke="#ad795b" strokeWidth={4}/></>:<g transform={mouthTransform}><path d="M165 247 Q219 274 269 238 Q260 299 219 301 Q178 295 165 247Z" fill="#533533"/><path d="M176 253 Q220 270 257 247 L252 267 Q219 278 184 267Z" fill="#fff3df" stroke="none"/></g>}
 </>}
 <g stroke="none" fill="#c98169" opacity=".62"><ellipse cx="117" cy="237" rx="19" ry="9"/><ellipse cx="312" cy="230" rx="18" ry="9"/></g>
 {role&&<Details role={role} protection={protection}/>}
 </g>
 </g>;
};
export const StyleProbe=()=> <AbsoluteFill style={{background:spec.palette.paper,fontFamily:'sans-serif',color:ink}}>
 <svg width="1080" height="1920" viewBox="0 0 1080 1920" aria-label="Оригинальная графическая проба двух персонажей">
 <defs><pattern id="paper" width="79" height="67" patternUnits="userSpaceOnUse"><path d="M4 13h2m21 19h1m36 17h3M51 5h1M13 57h2" stroke="#695442" strokeWidth="2" opacity=".13" strokeLinecap="round"/></pattern></defs>
 <rect width="1080" height="1920" fill="#dfbd98"/>
 <rect y="280" width="1080" height="1090" fill="#82908b"/>
 <path d="M0 620H1080M0 1110H1080" stroke="#536663" strokeWidth="15" opacity=".6"/>
 <g stroke="#52605d" strokeWidth="10"><rect x="92" y="338" width="338" height="274" rx="8" fill="#d2c8a9"/><path d="M261 340V612M92 475H430"/><rect x="720" y="680" width="265" height="480" rx="12" fill="#647777"/><path d="M740 925H968M740 1020H968" fill="none"/><rect x="794" y="736" width="117" height="87" fill="#a5aca0"/></g>
 <g transform="translate(22 636) scale(1.15)"><Worker/></g>
 <g transform="translate(530 618) scale(1.17)"><Worker older/></g>
 <path d="M0 1405 Q540 1393 1080 1405V1920H0Z" fill="#9c7d60" stroke={ink} strokeWidth="9"/>
 <rect width="1080" height="1920" fill="url(#paper)" pointerEvents="none"/>
 </svg>
 <div style={{position:'absolute',top:64,left:60,right:60,fontSize:32,fontWeight:800,letterSpacing:2}}>INDUSTRIAL EMPIRE · ART DIRECTION V2</div>
 <div style={{position:'absolute',top:117,left:60,fontSize:58,fontWeight:900}}>Заводские будни</div>
 <div style={{position:'absolute',top:200,left:60,fontSize:30}}>Проба стиля · фиксированный ракурс</div>
 <div style={{position:'absolute',top:1470,left:55,right:55,display:'flex',justifyContent:'space-between',fontSize:35,fontWeight:800}}><span>Дима</span><span>Петрович</span></div>
 <div style={{position:'absolute',top:1575,left:80,right:80,background:ink,color:'#fff6e8',padding:'25px 32px',fontWeight:900,fontSize:52,textAlign:'center',lineHeight:1.15,transform:'rotate(-1deg)'}}>А <span style={{color:spec.palette.accent}}>чертёж</span> ты посмотрел?</div>
 <div style={{position:'absolute',bottom:62,left:60,fontSize:24,color:'#fff6e8'}}>STYLE PROBE 0.1 · НЕ ПРИНЯТО</div>
 </AbsoluteFill>;

export const V2ExpressionSheet=()=> <AbsoluteFill style={{background:'#dfbd98',color:ink,fontFamily:'sans-serif',padding:'32px 48px'}}>
 <div style={{fontWeight:900,fontSize:42}}>V2 · Эмоции</div>
 <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:20,fontSize:30,fontWeight:700,marginTop:8,textAlign:'center'}}><span>Дима</span><span>Петрович</span></div>
 {EXPRESSION_IDS.map(id=><div key={id} style={{height:350,flexShrink:0,position:'relative',display:'grid',gridTemplateColumns:'1fr 1fr',gap:20,borderBottom:'2px solid #ac9178'}}>
 {(['dima','petrovich'] as const).map(character=><svg key={character} width="100%" height="300" viewBox="42 16 350 344" style={{alignSelf:'start'}}><Worker older={character==='petrovich'} expression={id}/></svg>)}
 <div style={{position:'absolute',bottom:8,left:0,right:0,textAlign:'center',fontWeight:800,fontSize:28}}>{expressionFor('dima',id).label}</div>
 </div>)}
 </AbsoluteFill>;

export const V2ShoulderSheet=()=> <AbsoluteFill style={{background:'#dfbd98',color:ink,fontFamily:'sans-serif',padding:'32px 48px'}}>
 <div style={{fontWeight:900,fontSize:42}}>V2 · Плечи и жесты</div>
 <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:20,fontSize:30,fontWeight:700,textAlign:'center'}}><span>Дима</span><span>Петрович</span></div>
 {([['rest',0,0,'Покой'],['explain',0,-40,'Объясняет'],['question',38,0,'Спрашивает'],['shrug',27,-27,'Разводит руками']] as const).map(([gesture,leftArm,rightArm,label])=><div key={gesture} style={{height:437,flexShrink:0,position:'relative',display:'grid',gridTemplateColumns:'1fr 1fr',gap:20,borderBottom:'2px solid #ac9178'}}>
 {([false,true] as const).map(older=><svg key={String(older)} width="100%" height="390" viewBox="-155 8 756 665"><Worker older={older} motion={{expression:'neutral',gesture,blink:1,headTilt:0,bodyTilt:0,bob:0,leftArm,rightArm,mouth:null}}/></svg>)}
 <div style={{position:'absolute',bottom:8,left:0,right:0,textAlign:'center',fontWeight:800,fontSize:28}}>{label}</div>
 </div>)}
 </AbsoluteFill>;
