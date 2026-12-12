import {AbsoluteFill,Img,staticFile} from 'remotion';

const views=['front','side'] as const;
export const PetrovichModelSheet=()=>(
 <AbsoluteFill style={{background:'#c4cdca',color:'#292832',fontFamily:'sans-serif',padding:60}}>
  <div style={{fontSize:35,letterSpacing:2,fontWeight:700}}>INDUSTRIAL EMPIRE · MODEL SHEET</div>
  <div style={{fontSize:76,fontWeight:800,marginTop:22}}>Петрович</div>
  <div style={{fontSize:35,marginTop:12}}>58 лет · опытный токарь</div>
  <div style={{display:'flex',gap:24,marginTop:92}}>
   {views.map(view=><div key={view} style={{width:468,textAlign:'center'}}>
    <Img src={staticFile('characters/petrovich/concept-0.1.0/'+view+'.svg')} style={{width:468,height:806}}/>
    <div style={{fontSize:31,fontWeight:600,marginTop:24}}>{view==='front'?'Фронт':'Профиль'}</div>
   </div>)}
  </div>
  <div style={{marginTop:90,padding:30,borderRadius:24,background:'#293742',color:'#f5e8d2',fontSize:30}}>Концепция 0.1.0 · статический модельный лист · анимационный риг не подключён</div>
 </AbsoluteFill>
);
