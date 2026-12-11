import {AbsoluteFill,Img,staticFile} from 'remotion';
import assets from './dima-hand-poses.json';
const views=['front','side'] as const;
const bones=['leftHand','rightHand'] as const;
const labels={relaxed:'Расслабленная',open:'Раскрытая',fist:'Сжатая'} as const;
export const DimaHandSheet=()=> <AbsoluteFill style={{background:'#c7d0cd',fontFamily:'sans-serif',color:'#292832',padding:54}}>
  <div style={{fontWeight:800,fontSize:46}}>Дима · положения кистей</div>
  <div style={{fontSize:25,marginTop:8}}>Графическая проверка · 12 вариантов</div>
  <div style={{display:'grid',gridTemplateColumns:'repeat(3, 1fr)',gap:14,marginTop:38}}>
    {assets.poses.map(p=><div key={p} style={{textAlign:'center',fontWeight:700,fontSize:26}}>{labels[p as keyof typeof labels]}</div>)}
    {views.flatMap(view=>bones.map(bone=>assets.poses.map(p=>{
      const e=assets.entries.find(a=>a.view===view&&a.bone===bone&&a.pose===p);
      if(!e)throw new Error('Missing QA hand');
      return <div key={view+bone+p} style={{height:350,background:'#e8e4d9',borderRadius:18,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:12}}>
        <div style={{position:'relative',width:190,height:223}}>
          <Img src={staticFile(e.path)} style={{width:189,height:213.5,position:'absolute',top:0,left:0}}/>
        </div>
        <div style={{fontSize:23,fontWeight:700}}>{view==='front'?'Фронт':'Профиль'} · {bone==='leftHand'?'левая':'правая'}</div>
        <div style={{fontSize:19}}>Палец {e.thumbEdge==='left'?'слева':'справа'}</div>
      </div>;
    })))}
  </div>
  <div style={{fontSize:25,marginTop:30}}>Единый размер и точка запястья · исходные слои сохранены</div>
</AbsoluteFill>;
