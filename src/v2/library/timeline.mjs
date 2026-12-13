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
