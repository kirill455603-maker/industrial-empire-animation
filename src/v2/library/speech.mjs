// Candidate articulation for the eight existing V2.7 drawings. No audio edits.
const shapes=Object.freeze(['rest','a','o','u','i','seal','lip','consonant']);
const labels=new Map(Object.entries({
 a:['a','ɐ'],o:['o','ɵ'],u:['u','ʊ'],i:['i','ɪ','e','ɛ','ɨ'],
 seal:['p','pʲ','b','bʲ','m'],lip:['f','fʲ','v','vʲ'],
 consonant:['ə','j','t̪','tʲ','n̪','s̪','sʲ','sʲː','r','rʲ','k','d̪','dʲ','ʐ','ʎ','ɲ','ɫ','tɕ','z̪','zʲ','ʂ','c','ɡ','ɕː','dʐː'],
}).flatMap(([shape,phones])=>phones.map(phone=>[phone,shape])));
const SPF=800, RATE=24000;
export function compileTrack(phones,samples){
 if(!Number.isSafeInteger(samples)||samples<=0||!Array.isArray(phones)||!phones.length)throw Error('Invalid candidate clock');
 let last=0;
 const spans=phones.map(p=>{
  if(!p||!Number.isFinite(p.startSeconds)||!Number.isFinite(p.endSeconds)||p.startSeconds<0||p.endSeconds<=p.startSeconds)throw Error('Invalid phone interval');
  const a=Math.round(p.startSeconds*RATE),b=Math.round(p.endSeconds*RATE),shape=labels.get(p.label);
  if(!shape)throw Error('Unmapped MFA phone: '+p.label);
  if(a<last||b<=a||b>samples)throw Error('Invalid phone interval');
  last=b;return {a,b,shape};
 });
 const frames=[],represented=new Set();
 for(let f=0;f<Math.ceil(samples/SPF);f++){
  const lo=f*SPF,hi=lo+SPF;
  const weights=Object.fromEntries(shapes.map(s=>[s,0]));
  weights.rest=SPF;
  const active=[];
  spans.forEach((s,i)=>{
   const n=Math.max(0,Math.min(s.b,hi)-Math.max(s.a,lo));
   if(n){weights[s.shape]+=n;weights.rest-=n;active.push(i);}
  });
  const selected=shapes.reduce((best,s)=>weights[s]>weights[best]?s:best,'rest');
  frames.push(selected);
  for(const i of active)if(spans[i].shape===selected)represented.add(i);
 }
 return {frames,unrepresented:spans.map((_,i)=>i).filter(i=>!represented.has(i))};
}
