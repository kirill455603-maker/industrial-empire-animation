import {AbsoluteFill} from 'remotion';
import {workshopPlan,type WorkshopAsset} from './workshop-layout.mjs';
import spec from './style-probe.json';

const ink=spec.palette.ink;
const Wall=()=> <g>
 <rect width="1080" height="1920" fill="#dec2a1"/>
 <rect y="235" width="1080" height="1250" fill="#a2aaa0"/>
 <path d="M0 1120H1080V1485H0Z" fill="#7c8b87"/>
 <path d="M0 254H1080 M0 1118H1080" fill="none" stroke="#647771" strokeWidth="16"/>
 <g stroke="#64706b" strokeWidth="11" strokeLinejoin="round">
 <path d="M38 235V1450M1040 235V1450" strokeWidth="35"/>
 <rect x="95" y="338" width="335" height="339" rx="8" fill="#d9d2b4"/>
 <path d="M262 338V677M95 508H430" fill="none"/>
 <path d="M112 360L246 493M283 360L415 493" stroke="#efe5ca" strokeWidth="7" opacity=".7"/>
 <path d="M596 235V420H982V235" fill="none" strokeWidth="16"/>
 <path d="M650 420v45M928 420v45" fill="none"/>
 <rect x="625" y="464" width="330" height="48" rx="20" fill="#f3d9a1"/>
 <rect x="820" y="570" width="132" height="150" rx="8" fill="#d7d0bc"/>
 <path d="M843 599h86M843 626h67M843 651h79M843 676h54" strokeWidth="7" strokeLinecap="round"/>
 </g>
 <path d="M0 725H1080" stroke="#e1d5bc" strokeWidth="10" opacity=".6"/>
 <path d="M150 1405L300 1180M790 1405L670 1180" stroke="#647771" strokeWidth="6" opacity=".5"/>
 </g>;

// Original stylized conventional lathe. Stationary silhouette only; not an engineering drawing.
export const Lathe=()=> <g stroke="#465b56" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round">
 <path d="M38 300H963L946 346H56Z" fill="#596e68"/>
 <path d="M70 346H271V470H58Z M746 346H927L946 470H734Z" fill="#6a8176"/>
 <path d="M91 376H244V439H86Z M767 376H903V439H760Z" fill="#7f9488" strokeWidth="5"/>
 <path d="M57 286V75Q57 47 84 47H222Q249 47 249 74V286Z" fill="#748c7d"/>
 <rect x="76" y="93" width="142" height="98" rx="8" fill="#576c63"/>
 <circle cx="112" cy="128" r="13" fill="#c6d1bc"/><circle cx="181" cy="128" r="13" fill="#c6d1bc"/>
 <path d="M106 173l16 -15M167 173l16 -15" fill="none"/>
 <path d="M233 128h34v42h-34" fill="#879a93"/>
 <ellipse cx="266" cy="150" rx="21" ry="57" fill="#9ba8a0"/>
 <path d="M267 103l18 13v13h-19M267 177h19v13l-18 10" fill="#bac1b3" strokeWidth="5"/>
 <path d="M50 286H963V303H50Z" fill="#a6b0a1"/>
 <path d="M281 268H943M281 247H943" stroke="#b6beb1" strokeWidth="9"/>
 <path d="M290 319H710" fill="none" stroke="#a9b5aa" strokeWidth="6"/>
 <path d="M433 236H640V301H433Z" fill="#6b8176"/>
 <rect x="454" y="165" width="154" height="71" rx="5" fill="#84968a"/>
 <path d="M475 165v-30h80v30M515 134v-21h40" fill="#61776e"/>
 <circle cx="534" cy="270" r="22" fill="#c1c6b5"/><path d="M534 248v44M512 270h44" fill="none" strokeWidth="5"/>
 <path d="M766 247V139Q767 109 795 109H864L904 148V247Z" fill="#84988a"/>
 <path d="M766 151H701L682 162L701 173H766" fill="#aeb9ad"/>
 <circle cx="905" cy="156" r="27" fill="#c3cabc"/><path d="M905 129v54M878 156h54" fill="none" strokeWidth="5"/>
 <path d="M63 214h175M64 229h174" stroke="#9eafa2" strokeWidth="4"/>
 <rect x="84" y="65" width="111" height="19" rx="4" fill="#d1d1b9" strokeWidth="3"/>
 <text x="139" y="80" textAnchor="middle" fill="#465b56" stroke="none" fontSize="16" fontWeight="bold">16К20</text>
 </g>;

const Bench=()=> <g>
 <path d="M0 0Q540 5 1080 0V470H0Z" fill="#a5896e"/>
 <path d="M0 4H1080V89H0Z" fill="#c4a688"/>
 <path d="M0 89H1080" stroke={ink} strokeWidth="8"/>
 <path d="M0 5H1080" stroke={ink} strokeWidth="9"/>
 <path d="M45 40q95 -7 166 4m182 20q98 -8 181 0m102 -31q105 8 186 0M30 232h1020" fill="none" stroke="#8b7059" strokeWidth="4" opacity=".5" strokeLinecap="round"/>
 </g>;

const Drawing=()=> <g stroke={ink} strokeWidth="4" strokeLinejoin="round">
 <path d="M4 13L222 3L238 46L19 62Z" fill="#e9dfc3"/>
 <path d="M32 20L184 14M34 28L184 22M190 13l9 34M21 43l166 -8" fill="none" stroke="#779392" strokeWidth="2"/>
 <path d="M76 25h34v-5h55v14h-55v-5H76Z" fill="none" stroke="#527c7e" strokeWidth="3"/>
 <path d="M68 14v23M172 12v23" stroke="#527c7e" strokeWidth="2"/>
 </g>;

const Caliper=()=> <g stroke="#435654" strokeWidth="4" strokeLinejoin="round">
 <path d="M8 5H24V17H225V29H24V43H8Z" fill="#aab7b2"/>
 <path d="M84 1H108V40H84V30H67V17H84Z" fill="#c7cec4"/>
 <path d="M35 17v7m15 -7v7m15 -7v7m60 -7v7m15 -7v7m15 -7v7m15 -7v7m15 -7v7m15 -7v7" strokeWidth="2"/>
 </g>;

const Asset=({a}:{a:WorkshopAsset})=>{
 const artwork=a.id==='workshop-wall'?<Wall/>:a.id==='lathe-16k20'?<Lathe/>:a.id==='workbench'?<Bench/>:a.id==='drawing'?<Drawing/>:a.id==='caliper'?<Caliper/>:null;
 if(!artwork)throw new Error('Unsupported workshop asset '+a.id);
 return <g transform={`translate(${a.x} ${a.y})`} data-asset={a.id}>{artwork}</g>;
};
export const WorkshopPlane=({plane}:{plane:WorkshopAsset['plane']})=><g>{workshopPlan().filter(a=>a.plane===plane).map(a=><Asset key={a.id} a={a}/>)}</g>;
export const WorkshopGrain=()=> <g><defs><pattern id="workshop-grain" width="71" height="59" patternUnits="userSpaceOnUse"><path d="M4 13h2m21 19h1m36 17h3M51 5h1M13 57h2" stroke="#695442" strokeWidth="2" opacity=".16" strokeLinecap="round"/></pattern></defs><rect width="1080" height="1920" fill="url(#workshop-grain)" pointerEvents="none"/></g>;
export const V2WorkshopSheet=()=> <AbsoluteFill style={{background:spec.palette.paper,color:ink,fontFamily:'sans-serif'}}>
 <svg width="1080" height="1920" viewBox="0 0 1080 1920"><WorkshopPlane plane="background"/><WorkshopPlane plane="midground"/><WorkshopPlane plane="foreground"/><WorkshopGrain/></svg>
 <div style={{position:'absolute',top:64,left:60,fontSize:42,fontWeight:900}}>V2 · Механический цех</div>
 <div style={{position:'absolute',top:130,left:60,fontSize:29}}>16К20 · простой · проба декорации</div>
 <div style={{position:'absolute',bottom:62,left:60,fontSize:26,color:'#fff6e8'}}>PROTOTYPE · НЕ ПРИНЯТО</div>
 </AbsoluteFill>;
