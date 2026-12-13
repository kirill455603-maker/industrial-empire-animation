import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import world from '../src/v2/library/world.json' with {type:'json'};
import cast from '../src/v2/library/cast.json' with {type:'json'};

const hash=value=>createHash('sha256').update(value).digest('hex');
const sources={
 characters:['library/cast.json','library/Costume.tsx','StyleProbe.tsx','expressions.json','expression-model.mjs','performance.mjs','library/acting.mjs','arm-geometry.mjs','shoulders.mjs'],
 props:['library/Props.tsx','library/acting.mjs'],
 machines:['library/Machines.tsx','Workshop.tsx','workshop-layout.mjs','workshop-layout.json'],
 locations:['library/Location.tsx'],
};
export function inventory(){
 const records=[];
 const sourceHashes={};
 for(const [kind,files] of Object.entries(sources)){
  const inputs=[...files,'library/world.json','style-probe.json'];
  if(kind==='locations')inputs.push(...sources.props,...sources.machines);
  const paths=inputs.map(file=>'src/v2/'+file);
  for(const path of paths)sourceHashes[path]??=hash(readFileSync(path));
  const assets=kind==='characters'?cast:world[kind];
  for(const [id,item] of Object.entries(assets)){
   records.push({id,kind,label:typeof item==='string'?item:item.name,
    version:world.version,source:world.provenance,paths,
    sha256:hash(JSON.stringify([kind,id,...paths.map(p=>sourceHashes[p])])),
    views:kind==='characters'?['fixed-near-front']:kind==='props'?['insert']:world.views,
    rights:'original-project-art',status:'REVIEW_PENDING'});
  }
 }
 if(new Set(records.map(r=>r.id)).size!==31)throw Error('Unexpected graphic asset inventory');
 const card=['src/v2/EndCard.tsx','src/v2/end-card.mjs','src/v2/style-probe.json'];
 for(const path of card)sourceHashes[path]=hash(readFileSync(path));
 return {schemaVersion:1,publicationApproved:false,sourceHashes,records,
  endCard:{id:'pilot',frames:150,version:world.version,source:world.provenance,paths:card,
    sha256:hash(JSON.stringify(card.map(p=>sourceHashes[p]))),rights:'original-project-art',status:'REVIEW_PENDING'}};
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 writeFileSync('out/library/graphics.json',JSON.stringify(inventory(),null,2)+'\n');
}
