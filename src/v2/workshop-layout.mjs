import layout from './workshop-layout.json' with {type:'json'};
const order=['background','midground','foreground'];
export function workshopPlan(){
 return layout.assets.map(a=>({...a})).sort((a,b)=>order.indexOf(a.plane)-order.indexOf(b.plane));
}
export function validateWorkshop(scene=layout){
 if(scene.schemaVersion!==1||scene.view!=='fixed-near-front'||scene.width!==1080||scene.height!==1920||scene.qualityStatus!=='PROTOTYPE')throw new Error('Invalid workshop profile');
 const ids=new Set();
 for(const a of scene.assets){
  if(ids.has(a.id)||!order.includes(a.plane)||!['location','equipment','furniture','prop'].includes(a.kind))throw new Error('Invalid asset '+a.id);
  ids.add(a.id);
  if(![a.x,a.y,a.width,a.height].every(Number.isFinite)||a.x<0||a.y<0||a.width<=0||a.height<=0||a.x+a.width>scene.width||a.y+a.height>scene.height)throw new Error('Asset outside canvas '+a.id);
  if(a.kind==='equipment'&&a.state!=='idle')throw new Error('Only idle equipment is supported');
 }
 for(const id of ['workshop-wall','lathe-16k20','workbench','drawing','caliper'])if(!ids.has(id))throw new Error('Missing '+id);
 for(const [key,id] of [['drawing','drawing'],['caliper','caliper'],['latheChuck','lathe-16k20']]){
  const a=scene.assets.find(v=>v.id===id),p=scene.anchors[key];
  if(!Array.isArray(p)||p.length!==2||!p.every(Number.isFinite)||p[0]<a.x||p[0]>a.x+a.width||p[1]<a.y||p[1]>a.y+a.height)throw new Error('Invalid anchor '+key);
 }
 return true;
}
