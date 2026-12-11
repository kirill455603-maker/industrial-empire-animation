import type {ReactNode} from 'react';
import {Img,staticFile} from 'remotion';
import rig from './rig-contract.json';
import {buildRigTree} from './rig-render.mjs';
import type {RigLayer,RigManifest,View,OffsetFor,RigNode} from './rig-render-contract';
import type {PoseSample} from './motion-library.mjs';

export const RigLayerImage=({layer}:{layer:RigLayer})=><Img src={staticFile(layer.path)} style={{position:'absolute',left:-layer.pivot[0],top:-layer.pivot[1],width:layer.width,height:layer.height,zIndex:0}}/>;

export const RigRenderer=({manifest,view,pose,offsetFor,renderContent}:{manifest:RigManifest;view:View;pose:PoseSample;offsetFor?:OffsetFor;renderContent?:(node:RigNode)=>ReactNode})=>{
 const tree=buildRigTree(rig,manifest,view,pose,offsetFor);
 const renderNode=(node:RigNode):ReactNode=><div key={node.bone} style={{position:'absolute',left:node.left,top:node.top,width:0,height:0,zIndex:node.layer.zIndex,transform:`rotate(${node.rotation}deg)`}}>
   {renderContent?renderContent(node):<RigLayerImage layer={node.layer}/>}
   {node.children.map(renderNode)}
 </div>;
 return <>{renderNode(tree)}</>;
};
