// Candidate montage clock for the approved PILOT Q3/Q5, independent of rendering.
// A line may bridge a camera cut, but must never leave its scene or overlap another line.
const FPS=30, RATE=24000, SPF=RATE/FPS;
const scenesSpec=[
 ['yard',150,1],['warehouse',390,3],['machining',810,7],
 ['assembly',1110,10],['quality',1350,12],['accounts',1650,14],['end-card',1800,14],
];
const shotEnds=[60,150,240,330,390,480,600,720,810,900,1020,1110,1200,1290,1350,1470,1560,1650,1800];
const starts=[15,150,240,390,488,600,720,810,900,1020,1110,1200,1350,1480];
const actors=['viktor','viktor','semenych','viktor','dima','petrovich','mihalych','viktor','alexander','viktor','viktor','anna','viktor','elena'];
const mouths=new Set(['rest','a','o','u','i','seal','lip','consonant']);
export function compileTimeline(takes){
 if(!Array.isArray(takes)||takes.length!==starts.length)throw Error('Invalid candidate count');
 const scenes=scenesSpec.map(([id,endFrame,lastLine],i)=>({id,startFrame:i?scenesSpec[i-1][1]:0,endFrame,lastLine}));
 const shots=shotEnds.map((endFrame,i)=>({index:i+1,startFrame:i?shotEnds[i-1]:0,endFrame}));
 let previousEnd=0;
 const lines=takes.map((take,i)=>{
  const index=i+1,startFrame=starts[i],scene=scenes.find(s=>s.lastLine>=index);
  if(!take||take.index!==index||take.actor!==actors[i])throw Error('Mismatch in pilot line identity');
  const {samples,frames}=take;
  if(!Number.isSafeInteger(samples)||samples<=0||!Array.isArray(frames)||frames.length!==Math.ceil(samples/SPF)||frames.some(m=>!mouths.has(m)))throw Error('Invalid line duration or mouth track');
  const startSample=startFrame*SPF,endSample=startSample+samples,endFrame=Math.ceil(endSample/SPF);
  if(startFrame<scene.startFrame||endFrame>scene.endFrame||startSample<previousEnd||endFrame>(starts[i+1]??scene.endFrame))throw Error('Overrun in pilot line '+index);
  previousEnd=endSample;
  return {index,actor:take.actor,scene:scene.id,startFrame,endFrame,startSample,endSample,samples,sourceSHA256:take.sourceSHA256,gridSHA256:take.textGridSHA256,text:take.text,mouthFrames:frames,unrepresented:take.unrepresented};
 });
 return {schemaVersion:1,status:'REVIEW_PENDING',publicationApproved:false,fps:FPS,sampleRate:RATE,frames:1800,scenes,shots,lines};
}

/** Review-only excerpt. Half-open intervals share the source frame clock. */
export function compileReviewFrames(spec){
 if(!spec||typeof spec!=='object')throw Error('Invalid review specification');
 const {startFrame,endFrame,actors:cast,shots,lines,actions}=spec;
 const integer=n=>Number.isSafeInteger(n);
 const range=x=>x&&integer(x.startFrame)&&integer(x.endFrame)&&x.startFrame>=startFrame&&x.endFrame<=endFrame&&x.startFrame<x.endFrame;
 if(!integer(startFrame)||!integer(endFrame)||startFrame<0||endFrame<=startFrame||endFrame>1800||
    !Array.isArray(cast)||!cast.length||!Array.isArray(shots)||!shots.length||!Array.isArray(lines)||!Array.isArray(actions))throw Error('Invalid review clock');
 if(new Set(cast).size!==cast.length)throw Error('Duplicate actor');
 if(cast.some(x=>!actors.includes(x)))throw Error('Unknown actor');
 let last=startFrame;const shotIds=new Set();
 for(const shot of shots){
  if(!range(shot)||!integer(shot.index)||shot.index<1)throw Error('Invalid shot');
  if(shotIds.has(shot.index))throw Error('Duplicate shot');
  if(shot.startFrame!==last)throw Error('Gap or Overlap in shots');
  last=shot.endFrame;shotIds.add(shot.index);
 }
 if(last!==endFrame)throw Error('Gap at end of shots');
 last=startFrame;const lineIds=new Set();
 for(const line of lines){
  if(!range(line)||!integer(line.index)||line.index<1||typeof line.text!=='string'||!line.text.trim()||
     !Array.isArray(line.mouthFrames)||line.mouthFrames.length!==line.endFrame-line.startFrame||
     line.mouthFrames.some(m=>!mouths.has(m)))throw Error('Invalid speech track');
  if(!cast.includes(line.actor))throw Error('Unknown actor in speech');
  if(line.captionWindows!==undefined){
   if(!Array.isArray(line.captionWindows)||!line.captionWindows.length)throw Error('Invalid caption windows');
   let captionEnd=line.startFrame;
   for(const cue of line.captionWindows){
    if(!range(cue)||cue.startFrame<line.startFrame||cue.endFrame>line.endFrame||
       cue.startFrame<captionEnd||typeof cue.text!=='string'||!cue.text.trim())throw Error('Invalid caption window');
    captionEnd=cue.endFrame;
   }
   if(line.captionWindows.map(c=>c.text).join(' ')!==line.text)throw Error('Invalid caption text');
  }
  if(line.startFrame<last)throw Error('Overlap in speech');
  if(lineIds.has(line.index))throw Error('Duplicate speech line');
  last=line.endFrame;lineIds.add(line.index);
 }
 const actionIds=new Set();
 for(const action of actions){
  if(!range(action)||typeof action.id!=='string'||! /^[a-z][a-z0-9-]*$/.test(action.id))throw Error('Invalid action');
  if(actionIds.has(action.id))throw Error('Duplicate action');
  actionIds.add(action.id);
 }
 return Array.from({length:endFrame-startFrame},(_,i)=>{
  const sourceFrame=startFrame+i,shot=shots.find(x=>x.startFrame<=sourceFrame&&sourceFrame<x.endFrame);
  const line=lines.find(x=>x.startFrame<=sourceFrame&&sourceFrame<x.endFrame);
  return {sourceFrame,shot:shot.index,speaker:line?.actor??null,caption:line?.captionWindows===undefined?(line?.text??''):(line.captionWindows.find(c=>c.startFrame<=sourceFrame&&sourceFrame<c.endFrame)?.text??''),
   lineStartFrame:line?.startFrame??null,lineEndFrame:line?.endFrame??null,
   mouths:Object.fromEntries(cast.map(actor=>[actor,line?.actor===actor?line.mouthFrames[sourceFrame-line.startFrame]:'rest'])),
   actions:Object.fromEntries(actions.map(x=>[x.id,Math.max(0,Math.min(1,(sourceFrame-x.startFrame)/(x.endFrame-x.startFrame)))]))};
 });
}
