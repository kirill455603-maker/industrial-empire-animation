// Deterministic base graphics authoring. Changes to released layers require a new revision.
export const BATCH_DESIGNS={
  "viktor": {
    "body": 77,
    "hip": 46,
    "head": 79,
    "headH": 152,
    "upper": 88,
    "lower": 89,
    "arm": 68,
    "fore": 56,
    "armW": 27,
    "legW": 30,
    "skin": "#d6a784",
    "shade": "#ad775f",
    "hair": "#65564b",
    "coat": "#354d69",
    "shadow": "#27384d",
    "pants": "#2c3b4e",
    "shoe": "#38383c",
    "shirt": "#e6e1d4",
    "trim": "#bba17b",
    "kind": "suit",
    "face": "bald",
    "brow": -3
  },
  "alexander": {
    "body": 53,
    "hip": 32,
    "head": 65,
    "headH": 158,
    "upper": 101,
    "lower": 96,
    "arm": 76,
    "fore": 62,
    "armW": 19,
    "legW": 21,
    "skin": "#ddad8a",
    "shade": "#b77d64",
    "hair": "#554638",
    "coat": "#8299a6",
    "shadow": "#5d7382",
    "pants": "#566570",
    "shoe": "#3e4246",
    "shirt": "#d4d7d0",
    "trim": "#a8b7b9",
    "kind": "work",
    "face": "beard",
    "brow": 0
  },
  "mikhailych": {
    "body": 82,
    "hip": 42,
    "head": 78,
    "headH": 145,
    "upper": 91,
    "lower": 90,
    "arm": 67,
    "fore": 58,
    "armW": 29,
    "legW": 28,
    "skin": "#c99472",
    "shade": "#a76c56",
    "hair": "#574637",
    "coat": "#52634d",
    "shadow": "#394938",
    "pants": "#414e42",
    "shoe": "#393a36",
    "shirt": "#a8ad91",
    "trim": "#87947b",
    "kind": "work",
    "face": "mustache",
    "brow": 4
  },
  "anna": {
    "body": 54,
    "hip": 38,
    "head": 65,
    "headH": 151,
    "upper": 96,
    "lower": 93,
    "arm": 67,
    "fore": 55,
    "armW": 19,
    "legW": 22,
    "skin": "#e5b699",
    "shade": "#b9826c",
    "hair": "#784d3d",
    "coat": "#bcc2bd",
    "shadow": "#939f9e",
    "pants": "#52646a",
    "shoe": "#42494c",
    "shirt": "#ede6d9",
    "trim": "#758b92",
    "kind": "work",
    "face": "bun",
    "brow": -1
  },
  "semyonych": {
    "body": 72,
    "hip": 45,
    "head": 76,
    "headH": 139,
    "upper": 81,
    "lower": 82,
    "arm": 64,
    "fore": 53,
    "armW": 26,
    "legW": 29,
    "skin": "#cf9d7e",
    "shade": "#a3715e",
    "hair": "#a19e92",
    "coat": "#80664e",
    "shadow": "#624d3d",
    "pants": "#625e4f",
    "shoe": "#4c4941",
    "shirt": "#8d9b8a",
    "trim": "#aa9276",
    "kind": "vest",
    "face": "graymustache",
    "brow": 2
  },
  "elena": {
    "body": 57,
    "hip": 39,
    "head": 69,
    "headH": 147,
    "upper": 92,
    "lower": 90,
    "arm": 66,
    "fore": 56,
    "armW": 21,
    "legW": 23,
    "skin": "#e0ad91",
    "shade": "#b77d66",
    "hair": "#514341",
    "coat": "#884956",
    "shadow": "#683640",
    "pants": "#52525c",
    "shoe": "#443a43",
    "shirt": "#e0d9ce",
    "trim": "#c69a95",
    "kind": "blazer",
    "face": "short",
    "brow": -2
  }
};
function sideScalp(d){
 const h=d.head,t=-d.headH;
 if(d.face==='bald')return `M ${-h+7} ${t+37} Q ${-h+8} ${t+13} ${-h+30} ${t+8} Q ${-h+23} ${t+28} ${-h+26} ${t+45} Q ${-h+18} ${t+62} ${-h+12} -76 L ${-h+7} -64 Z`;
 if(d.face==='bun')return `M ${-h+7} ${t+56} Q ${-h-7} ${t+15} ${-h+12} ${t+3} Q 1 ${t-15} ${h-11} ${t+12} Q ${h+2} ${t+32} ${h-6} ${t+56} Q ${h-23} ${t+42} ${h-33} ${t+23} Q ${-h+30} ${t+47} ${-h+7} ${t+56} Z`;
 if(d.face==='short')return `M ${-h+4} -52 L ${-h+1} ${t+36} Q ${-h-4} ${t-9} -9 ${t-6} Q ${h+4} ${t-5} ${h-5} ${t+43} L ${h-7} ${t+49} Q ${h-27} ${t+39} ${h-38} ${t+21} Q ${-h+30} ${t+38} ${-h+24} ${t+45} L ${-h+20} -52 Z`;
 const part=d.face==='beard'?h-38:d.face==='graymustache'?h-30:h-25;
 return `M ${-h+7} ${t+38} Q ${-h+3} ${t-4} -9 ${t-6} Q ${h-2} ${t-5} ${h-6} ${t+25} L ${h-7} ${t+47} Q ${h-20} ${t+37} ${part} ${t+20} Q ${-h+30} ${t+32} ${-h+23} ${t+31} L ${-h+17} -69 L ${-h+8} -56 Z`;
}
export function buildBaseAssets(designs,rig,hash){
 return buildAssets(designs,rig,hash,false);
}

export function buildBatchFaceAssets(designs,rig,hash){
 return buildAssets(designs,rig,hash,true);
}

function buildAssets(designs,rig,hash,animatedHeads){
 const out={},manifests={},profiles={};
 const ink="#333039",light="#eee5d7",stroke=`stroke="${ink}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"`;
 const P=(d,fill,extra="")=>{if(extra!==""&&extra!=='stroke-width="0"')throw Error("Unsupported path style");return `<path d="${d}" fill="${fill}" ${extra?stroke.replace('stroke-width="3.5"',extra):stroke} />`;};
 const line=(d,fill=ink,w=2.2)=>`<path d="${d}" fill="none" stroke="${fill}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
 const E=(x,y,rx,ry,fill,outline=true)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${outline?stroke:""}/>`;
 const R=(x,y,w,h,rx,fill,outline=true)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" ${outline?stroke:""}/>`;
 for(const [id,d] of Object.entries(designs)){
  const manifest={schemaVersion:1,characterId:id,revision:"0.1.2",rigVersion:rig.rigVersion,views:[...rig.views],origin:"Original parameterized vector character layers authored for Industrial Empire Animation",rights:"Original project prototype; no third-party art included; project licensing remains to be finalized",qualityStatus:"PROTOTYPE",layers:[]};
  for(const view of rig.views){
   const side=view==="side",w=side?Math.round(d.body*.76):d.body,h=d.head,top=-d.headH;
   for(const bone of Object.keys(rig.boneParents)){
    if(animatedHeads && bone!=="head")continue;
    const left=bone.startsWith("left"),sign=left?-1:1,far=side&&left;
    const c=far?d.shadow:d.coat,skin=far?d.shade:d.skin;
    const sleeve=d.kind==="vest"?d.shirt:c;
    let art="",offset=[0,0],z=0;
    if(bone==="torso"){
     art=P(`M ${-w+13} -102 Q ${-w} -96 ${-w} -64 L ${-w+5} 63 Q ${-w+2} 88 ${-w+19} 96 Q 0 106 ${w-19} 96 Q ${w-4} 93 ${w-4} 65 L ${w} -64 Q ${w} -95 ${w-13} -102 Q 0 -115 ${-w+13} -102 Z`,d.coat);
     art+=P(`M ${-w+8} -57 Q ${-w+22} -28 ${-w+14} 42 L ${-w+19} 92 Q ${-w+5} 91 ${-w+5} 64 Z`,d.shadow,'stroke-width="0"');
     if(d.kind==="suit"||d.kind==="blazer"){
      art+=P(`M -24 -103 L 0 -50 L 27 -104 Q 0 -110 -24 -103 Z`,d.shirt);
      art+=P(`M -29 -101 L -42 -67 L -18 -54 L -28 -38 L 0 5 L -3 -48 Z`,d.shadow);
      art+=P(`M 30 -101 L 43 -67 L 17 -54 L 27 -38 L 0 5 L 3 -48 Z`,d.coat);
      if(d.kind==="suit")art+=P("M -6 -98 L 6 -98 L 10 -88 L 4 -78 L 9 -51 L 0 -42 L -9 -51 L -4 -78 L -10 -88 Z","#986050");
      for(const y of [15,43,71])art+=E(3,y,3,3,d.trim,false);
      art+=line(`M ${w-38} 48 l 23 0`);art+=line(`M ${-w+15} 48 l 23 0`);
     }else{
      art+=P("M -25 -102 L -18 -69 L 0 -86 L 18 -69 L 25 -102 Z",d.shirt);
      art+=line("M 0 -84 L 0 91",ink,3);
      if(!side)for(const x of [-w+13,w-39]){art+=R(x,-41,26,34,4,d.shadow);art+=line(`M ${x} -33 h 26`,d.trim);}
      else{art+=R(11,-41,25,32,4,d.shadow);art+=line("M 11 -33 h 25",d.trim);}
      for(const y of [-52,-20,12,44,75])art+=E(4,y,2.4,2.4,d.trim,false);
     }
     art+=line(`M ${-w+14} 83 Q 0 92 ${w-14} 83`,d.trim,2);
    }else if(bone==="neck"){
     offset=[0,-103];z=2;
     art=P("M -18 -29 L 18 -29 L 21 8 Q 0 18 -21 8 Z",skin)+P("M -17 -28 L -17 -4 Q 0 3 19 -3 L 18 -29 Z",d.shade,'stroke-width="0"');
    }else if(bone==="head"){
     offset=[0,-22];z=4;
     if(!side){
      art+=E(-h+5,top*.49,12,17,d.skin)+E(h-5,top*.49,12,17,d.skin);
      art+=P(`M ${-h+11} ${top+36} Q ${-h+8} ${top+2} 0 ${top+3} Q ${h-5} ${top+1} ${h-8} ${top+42} L ${h-5} -47 Q ${h-3} -15 ${h*.52} -5 Q 0 18 ${-h*.52} -5 Q ${-h-1} -15 ${-h+3} -48 Z`,d.skin);
      art+=P(`M ${-h+11} ${top+42} L ${-h+12} -48 Q ${-h+15} -17 ${-h*.42} -5 Q ${-h*.78} -39 ${-h+18} ${top+42} Z`,d.shade,'stroke-width="0"');
     }else{
      art+=P(`M ${-h+7} ${top+37} Q ${-h+5} ${top+2} -9 ${top+3} Q ${h-6} ${top+3} ${h-6} ${top+43} L ${h-7} -83 Q ${h+15} -72 ${h+12} -66 L ${h-7} -61 Q ${h+1} -46 ${h-9} -43 Q ${h-2} -25 ${h-16} -15 Q ${h*.3} 12 -23 2 Q ${-h+7} -6 ${-h+5} -47 Z`,d.skin);
      art+=E(-h*.43,-66,12,17,d.skin)+line(`M ${-h*.43-3} -72 q 10 5 0 13`,d.shade);
     }
     // Individual hair silhouettes and facial features, authored independently by profile.
     if(d.face==="bald"){
      art+=P(side?sideScalp(d):`M ${-h+7} ${top+44} Q ${-h+2} ${top+13} ${-h+25} ${top+11} Q ${-h+20} ${top+32} ${-h+25} ${top+53} L ${-h+12} -69 Z`,d.hair);
      if(!side)art+=P(`M ${h-7} ${top+44} Q ${h-2} ${top+13} ${h-25} ${top+11} L ${h-25} ${top+53} L ${h-12} -69 Z`,d.hair);
      art+=line("M -23 -129 Q 0 -133 23 -129",d.shade,1.8);
     }else if(d.face==="bun"){
      if(side)art+=E(-h-5,top+42,24,28,d.hair);
      else art+=E(0,top+1,29,23,d.hair);
      art+=P(side?sideScalp(d):`M ${-h+7} ${top+54} Q ${-h-9} ${top+1} 0 ${top-5} Q ${h+10} ${top+1} ${h-5} ${top+55} Q 22 ${top+30} 14 ${top+14} Q -13 ${top+43} ${-h+7} ${top+54} Z`,d.hair);
      art+=line(`M -45 ${top+19} Q -3 ${top+1} 32 ${top+16}`,"#ac7556");
     }else if(d.face==="short"){
      art+=P(side?sideScalp(d):`M ${-h+4} -52 L ${-h-1} ${top+38} Q ${-h-4} ${top-7} 1 ${top-5} Q ${h+5} ${top-3} ${h-2} ${top+49} L 35 ${top+38} Q 10 ${top+24} 0 ${top+12} Q -24 ${top+38} -43 ${top+39} L -42 -51 Z`,d.hair);
      art+=line(`M -48 ${top+25} Q -14 ${top+3} 18 ${top+8}`,"#8a6c5a");
     }else{
      art+=P(side?sideScalp(d):`M ${-h+6} ${top+55} L ${-h+5} ${top+23} Q ${-h+9} ${top-4} 0 ${top-5} Q ${h-5} ${top-2} ${h-5} ${top+26} L ${h-10} ${top+51} Q 20 ${top+22} 4 ${top+20} Q -12 ${top+29} ${-h+21} ${top+30} L ${-h+14} -62 Z`,d.hair);
      art+=line(`M -43 ${top+12} Q -4 ${top+1} 36 ${top+13}`,d.face==="graymustache"?"#d3cbbb":"#8c735b");
     }
     const ey=top+72;
     const eyes=side?[h-25]:[-25,25];
     if(!animatedHeads)for(const x of eyes){
      art+=line(`M ${x-13} ${ey-15+d.brow} Q ${x} ${ey-20} ${x+13} ${ey-14-d.brow}`,d.hair,4);
      art+=E(x,ey,13,9,light)+E(x+(side?4:1),ey+1,4.7,6,ink,false);
      art+=E(x+(side?5:2),ey-1,1.4,1.4,"#fff",false);
     }
     if(!side)art+=line("M 0 -65 Q -6 -55 -8 -50 Q 0 -45 8 -50",d.shade,2.8);
     if(d.face==="beard"){
      art+=side?P(`M ${h-13} -43 Q ${h-6} -16 ${h-30} -5 Q 5 7 -13 -3 L 2 -25 Q 22 -28 ${h-13} -43 Z`,d.hair):P(`M ${-h+10} -46 Q -35 -27 0 -31 Q 35 -27 ${h-10} -46 L ${h-18} -17 Q 0 22 ${-h+18} -17 Z`,d.hair);
     }
     if(d.face==="mustache"||d.face==="graymustache"){
      const x=side?h-26:0;
      art+=P(`M ${x} -49 Q ${x-19} -55 ${x-34} -36 Q ${x-21} -29 ${x} -40 Q ${x+21} -29 ${x+34} -36 Q ${x+19} -55 ${x} -49 Z`,d.hair);
     }
     if(d.face==="beard"||d.face==="short"){
      if(side){art+=R(h-41,ey-13,30,26,6,"none");art+=line(`M ${h-41} ${ey-6} L ${-h*.3} ${ey-10}`,ink,3);}
      else{art+=R(-44,ey-13,38,26,6,"none");art+=R(6,ey-13,38,26,6,"none");art+=line(`M -6 ${ey-3} Q 0 ${ey-7} 6 ${ey-3}`,ink,3);}
     }
     const mx=side?h-22:0;
     if(!animatedHeads)art+=line(`M ${mx-13} -26 Q ${mx} -22 ${mx+11} -27`,d.face==="beard"?"#d5a180":ink,2.8);
     if(d.face==="bald"||d.face==="graymustache"||d.face==="mustache")art+=line(`M ${mx-12} -14 Q ${mx} -10 ${mx+12} -14`,d.shade,2);
    }else if(bone.endsWith("UpperArm")){
     offset=[side?(left?-9:9):sign*(w-4),-78];z=far?-4:3;
     const q=d.armW,L=d.arm;
     art=P(`M ${-q+3} -12 Q 0 -24 ${q-3} -12 Q ${q+3} 9 ${q-3} ${L-4} Q 0 ${L+13} ${-q+3} ${L-4} Q ${-q-3} 9 ${-q+3} -12 Z`,sleeve);
     art+=line(`M ${far?q-7:-q+8} 7 L ${far?q-8:-q+10} ${L-10}`,d.shadow,2.5);
    }else if(bone.endsWith("Forearm")){
     offset=[0,d.arm];z=1;const q=d.armW-3,L=d.fore;
     art=P(`M ${-q} -10 Q 0 -16 ${q} -10 L ${q-4} ${L+4} Q 0 ${L+11} ${-q+4} ${L+4} Z`,sleeve);
     art+=R(-q+4,L-7,2*q-8,14,4,far?d.shadow:d.trim);
     art+=line(`M ${-q+5} 5 L ${-q+7} ${L-13}`,d.shadow);
    }else if(bone.endsWith("Hand")){
     offset=[0,d.fore];z=1;const q=d.armW-6,thumb=side?1:sign;
     art=P(`M ${-q+3} -7 Q 0 -13 ${q-3} -7 L ${q} 23 Q ${q} 35 ${q-9} 38 L ${-q+8} 38 Q ${-q} 35 ${-q} 22 Z`,skin);
     art+=P(`M ${thumb*(q-2)} 5 Q ${thumb*(q+10)} 9 ${thumb*(q+8)} 23 Q ${thumb*(q+5)} 29 ${thumb*(q-1)} 20 Z`,skin);
     for(const x of [-q/2,0,q/2])art+=line(`M ${x} 23 v 10`,d.shade,1.7);
    }else if(bone.endsWith("Thigh")){
     offset=[side?(left?-10:11):sign*d.hip,82];z=far?-5:-2;const q=d.legW,L=d.upper;
     art=P(`M ${-q} -14 Q 0 -24 ${q} -14 L ${q-3} ${L+5} Q 0 ${L+13} ${-q+3} ${L+5} Z`,far?d.shadow:d.pants);
     art+=line(`M ${-q+7} 4 Q ${-q+10} 45 ${-q+8} ${L-8}`,d.shadow,2.6);
    }else if(bone.endsWith("Shin")){
     offset=[0,d.upper];z=1;const q=d.legW-3,L=d.lower;
     art=P(`M ${-q} -11 Q 0 -18 ${q} -11 L ${q-3} ${L+5} Q 0 ${L+9} ${-q+3} ${L+5} Z`,far?d.shadow:d.pants);
     art+=line(`M ${-q+6} 9 L ${-q+8} ${L-12}`,d.shadow,2.4);
     art+=line(`M ${-q+3} ${L-4} Q 0 ${L+1} ${q-3} ${L-4}`,ink,2);
    }else if(bone.endsWith("Foot")){
     offset=[0,d.lower];z=1;const q=d.legW;
     art=side?P(`M ${-q+2} -7 L ${q-5} -7 L ${q+28} 13 Q ${q+39} 23 ${q+33} 31 L ${-q-5} 31 Q ${-q-9} 20 ${-q+2} -7 Z`,far?d.shadow:d.shoe):P(`M ${-q+3} -7 L ${q-3} -7 Q ${q+8} 11 ${q+6} 28 Q 0 34 ${-q-6} 28 Q ${-q-8} 11 ${-q+3} -7 Z`,d.shoe);
     art+=line(side?`M ${-q-4} 26 H ${q+31}`:`M ${-q-5} 25 Q 0 30 ${q+5} 25`,"#aea18e",3);
     art+=line("M -9 5 H 9 M -9 11 H 9","#b2ab9d",2);
    }else throw Error("Unexpected bone "+bone);
    const assetRevision=animatedHeads?"faces/0.1.0":bone==="head"&&side?"0.1.2":bone==="torso"||bone==="neck"||(bone==="head"&&!side)?"0.1.1":"0.1.0";
    const path=`characters/${id}/${assetRevision}/${view}/${bone}.svg`;
    const content=`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="650" viewBox="0 0 400 650" data-character="${id}" data-bone="${bone}" data-view="${view}"><g transform="translate(200 325)">${art}</g></svg>\n`;
    out["public/"+path]=content;
    if(animatedHeads){
     (profiles[id]??={})[view]={path,sha256:hash(content),eyes:side?[h-25]:[-25,25],
      eyeY:top+72,mouthX:side?h-22:0,brow:d.brow,hair:d.hair,
      lip:d.face==="beard"?"#d5a180":ink,skin:d.skin};
     continue;
    }
    manifest.layers.push({id:view+"-"+bone,view,bone,path,sha256:hash(content),width:400,height:650,pivot:[200,325],offset,zIndex:z,assetRevision});
   }
  }
  if(animatedHeads)continue;
  manifests[id]=manifest;out[`src/characters/${id}-manifest.json`]=JSON.stringify(manifest,null,2)+"\n";
 }
 if(animatedHeads){
  out["src/characters/batch-face-profiles.json"]=JSON.stringify(profiles,null,2)+"\n";
  return {out,profiles};
 }
 return {out,manifests};
}
