import {AbsoluteFill} from 'remotion';
import {RigRenderer} from './RigRenderer';
import viktor from './viktor-manifest.json';
import alexander from './alexander-manifest.json';
import mikhailych from './mikhailych-manifest.json';
import anna from './anna-manifest.json';
import semyonych from './semyonych-manifest.json';
import elena from './elena-manifest.json';
import type {View} from './rig-render-contract';
export const batchEntries=[{name:'Виктор Павлович',id:'viktor',manifest:viktor},{name:'Александр Сергеевич',id:'alexander',manifest:alexander},{name:'Михалыч',id:'mikhailych',manifest:mikhailych},{name:'Анна',id:'anna',manifest:anna},{name:'Семёныч',id:'semyonych',manifest:semyonych},{name:'Елена Викторовна',id:'elena',manifest:elena}] as const;
const neutral={x:0,hipShift:0,bob:0,lean:0,angles:{}};
export const CharacterBatchSheet=()=> <AbsoluteFill style={{background:'#c7d0cd',fontFamily:'sans-serif',color:'#292832',padding:30}}>
 <div style={{fontWeight:800,fontSize:32,height:60}}>INDUSTRIAL EMPIRE · BASE RIGS · PROTOTYPE</div>
 <div style={{display:'grid',gridTemplateColumns:'repeat(2, 1fr)',gap:14}}>{batchEntries.map(({name,manifest})=><div key={manifest.characterId} style={{height:592,position:'relative',background:'#e7e4d9',borderRadius:18,overflow:'hidden'}}>
  <div style={{position:'absolute',top:14,left:20,right:20,fontSize:26,fontWeight:700}}>{name}</div>
  {(['front','side'] as View[]).map((view,i)=><div key={view} style={{position:'absolute',left:i===0?122:367,top:294,transform:'scale(0.82)',transformOrigin:'0 0'}}><RigRenderer manifest={manifest} view={view} pose={neutral}/></div>)}
  <div style={{position:'absolute',bottom:14,left:0,width:'50%',textAlign:'center',fontSize:19}}>Фронт</div><div style={{position:'absolute',bottom:14,right:0,width:'50%',textAlign:'center',fontSize:19}}>Профиль</div>
 </div>)}</div>
 </AbsoluteFill>;
