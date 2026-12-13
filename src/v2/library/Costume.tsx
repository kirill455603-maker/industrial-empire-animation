import cast from './cast.json';

export type Role=keyof typeof cast;
export type Protection='none'|'helmet'|'shop';

const cuts={
 receding:'M87 176Q50 103 129 65L165 58Q177 84 126 116L111 170Z M280 69Q365 69 356 169L330 156Q326 99 280 69Z',
 parted:'M86 168Q40 70 143 43Q231 5 293 55Q365 56 359 164L333 153L301 100L269 73Q185 119 117 104L102 167Z',
 crew:'M82 160L76 94L104 92L91 59L138 64L157 39L284 44L296 58L342 52L355 164L333 156L316 100L126 95L108 155Z',
 sparse:'M86 167Q56 123 90 83L64 80Q100 36 154 65L131 95L111 155Z M289 76Q325 40 371 91L351 94L363 168L330 147Z',
 bun:'M85 173Q38 95 114 54Q196 1 273 35Q382 57 354 171L332 150Q319 119 264 85Q189 139 110 129L103 172Z',
 bob:'M84 226Q34 177 66 91Q98 2 215 26Q383 20 377 179L350 247L322 139L293 83Q220 136 111 128Z',
};
export function Hair({role,covered}:{role:Role;covered:boolean}){
 const {hair,style}=cast[role];
 if(!Object.hasOwn(cuts,style))throw Error('Missing hairstyle for '+role);
 return <g fill={hair}>
 {role==='anna'&&!covered&&<circle cx="293" cy="50" r="52"/>}
 <path d={cuts[style as keyof typeof cuts]}/>
 {role==='alexander'&&<path d="M92 205 Q116 273 159 280Q211 323 274 283Q331 265 352 199L346 271Q315 354 218 350Q107 339 92 250Z"/>}
 {role==='viktor'&&<path d="M165 86Q209 77 248 87M179 99Q213 93 235 99" stroke="#bc7751" fill="none" strokeWidth="4"/>}
 </g>;
}
export function Clothes({role}:{role:Role}){
 const {uniform}=cast[role];
 if(uniform==='suit')return <>
 <path d="M164 338L221 525L285 336Z" fill="#ffefdb" />
 <path d="M144 345L170 335L220 505L276 334L309 352L279 383L296 407L221 522L145 412L168 385Z" fill={role==='viktor'?'#465877':'#a44d5d'} strokeWidth="5"/>
 {role==='viktor'?<path d="M199 353L226 378L213 454L223 487L242 445L233 379L250 353Z" fill="#b35138" strokeWidth="4"/>:<circle cx="282" cy="393" r="11" fill="#f3bd5a"/>}
 <path d="M223 520V650"/><circle cx="239" cy="558" r="7" fill="#ecd7bb"/>
 </>;
 return <>
 <path d="M164 331 L221 395 L282 331 M220 396 L223 650" fill="none"/>
 <path d="M160 465 L204 469 L204 518 L160 514Z M247 469 L289 465 L290 514 L247 518Z" fill="#26353a" fillOpacity=".29" strokeWidth="4"/>
 {uniform==='vest'?<path d="M143 348L187 389L181 635M303 344L261 385L266 635" stroke="#6b422d" fill="none" strokeWidth="14"/>:<path d="M138 434H307" stroke="#f2dfa9" opacity=".8" strokeWidth="14"/>}
 <path d="M244 460v-23" strokeWidth="9" stroke="#ab4b34"/>
 </>;
}
export function Details({role,protection}:{role:Role;protection:Protection}){
 const glasses=role==='elena'||role==='alexander';
 return <>
 {(role==='mihalych'||role==='semenych')&&<path d="M215 236Q190 218 135 255Q159 260 171 253Q187 266 215 248Q244 260 264 252L310 253Q258 214 215 236Z" fill={cast[role].hair} strokeWidth="5"/>}
 {(glasses||protection==='shop')&&<g fill={protection==='shop'?'#c2f5fc':'none'} fillOpacity=".16" strokeWidth={glasses?7:5}>
  <rect x="104" y="152" width="100" height="74" rx={role==='elena'?32:15}/>
  <rect x="216" y="148" width="100" height="74" rx={role==='elena'?32:15}/>
  <path d="M203 176H217 M104 178L83 174 M316 174L350 168"/>
 </g>}
 {protection!=='none'&&<g fill={role==='viktor'||role==='alexander'?'#fff5de':'#f3b041'}>
  <path d="M74 101Q89 1 218 1Q345 3 364 98Z"/>
  <path d="M187 88L193 0H246L250 88"/>
  <path d="M65 89Q218 72 373 91L396 112Q229 97 55 116Z"/>
 </g>}
 </>;
}
