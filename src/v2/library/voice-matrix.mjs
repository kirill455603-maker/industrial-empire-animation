// Review matrix, not a new edit of the pilot. Source audio is never stretched.
const selection=[[1,'viktor','yard'],[3,'semenych','warehouse'],[5,'dima','machining'],[6,'petrovich','machining'],[7,'mihalych','machining'],[9,'alexander','assembly'],[12,'anna','quality'],[14,'elena','accounts']];
const forms=new Set(['rest','a','o','u','i','seal','lip','consonant']);
const SPF=800,PAD=12;
export function compileVoiceMatrix(t){
 if(!t||t.status!=='REVIEW_PENDING'||t.publicationApproved!==false||t.fps!==30||t.sampleRate!==24000||t.frames!==1800||!Array.isArray(t.lines))throw Error('Invalid matrix source');
 const ids=new Set();
 for(const l of t.lines){if(!l||!Number.isSafeInteger(l.index)||ids.has(l.index))throw Error('Duplicate or invalid line');ids.add(l.index);}
 let offset=0;
 const clips=selection.map(([index,actor,scene])=>{
  const l=t.lines.find(x=>x.index===index);
  if(!l)throw Error('Missing selected line');
  const {startFrame,endFrame,startSample,endSample,samples,mouthFrames}=l;
  if(l.actor!==actor||l.scene!==scene||![startFrame,endFrame,startSample,endSample,samples].every(Number.isSafeInteger)||
     startFrame<PAD||endFrame<=startFrame||endFrame+PAD>t.frames||startSample!==startFrame*SPF||
     samples<=0||endSample!==startSample+samples||endFrame!==Math.ceil(endSample/SPF)||
     !Array.isArray(mouthFrames)||mouthFrames.length!==endFrame-startFrame||mouthFrames.some(m=>!forms.has(m)))throw Error('Invalid selected line '+index);
  const clip={index,actor,scene,sourceStartFrame:startFrame,sourceStartSample:startSample,sourceEndSample:endSample,
   outputStartFrame:offset,speechStartFrame:offset+PAD,speechEndFrame:offset+PAD+mouthFrames.length,
   outputEndFrame:offset+PAD*2+mouthFrames.length,mouthFrames:[...mouthFrames]};
  offset=clip.outputEndFrame;return clip;
 });
 return {status:'REVIEW_PENDING',publicationApproved:false,fps:30,sampleRate:24000,frames:offset,clips};
}
