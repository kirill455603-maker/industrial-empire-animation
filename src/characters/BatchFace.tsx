import {useId} from 'react';
import {RigLayerImage} from './RigRenderer';
import {demoBlink, faceGeometry} from './batch-face.mjs';
import profiles from './batch-face-profiles.json';
import contract from './rig-contract.json';
import type {RigNode, View} from './rig-render-contract';

type CharacterId = keyof typeof profiles;

export function BatchFace({id, view, node, frame, emotion}: {
  id: CharacterId; view: View; node: RigNode; frame: number; emotion: string;
}) {
  const clipPrefix = useId();
  const profile = profiles[id][view];
  const cue = frame * contract.visemes.length / 90;
  const index = Math.min(contract.visemes.length - 1, Math.floor(cue));
  const returning = frame >= 84;
  const progress = Math.min(1, returning ? (frame - 84) / 4 : (cue - index) * 2.5);
  const face = faceGeometry(view, {
    emotion,
    viseme: returning ? 'rest' : contract.visemes[index],
    previousViseme: contract.visemes[returning ? index : Math.max(0, index - 1)],
    blend: progress * progress * (3 - 2 * progress),
    blink: demoBlink(frame),
    gaze: 1.4 * Math.sin(frame / 10),
  });
  const eyeY = profile.eyeY;
  const eyeWidth = view === 'side' ? 11 : 13;
  const {mouthX: x} = profile;
  const y = -26;
  const {width, upper, lower, teeth} = face.mouth;
  const mouth = `M ${x-width} ${y} Q ${x} ${y+upper} ${x+width} ${y-1} Q ${x} ${y+lower} ${x-width} ${y} Z`;
  return <>
    <RigLayerImage layer={{...node.layer, path: profile.path}}/>
    <svg aria-hidden="true" width={node.layer.width} height={node.layer.height} style={{
      position: 'absolute', left: -node.layer.pivot[0], top: -node.layer.pivot[1], zIndex: 1,
    }}>
      <g transform={`translate(${node.layer.pivot.join(' ')})`}>
        {profile.eyes.map((eye, i) => {
          const slope = face.browSlope * (eye < 0 ? 1 : -1);
          const brow = eyeY - 15 - face.browLift;
          const clip = `${clipPrefix}-${i}`;
          return <g key={eye}>
            <path d={`M ${eye-13} ${brow+profile.brow-slope} Q ${eye} ${brow-5} ${eye+13} ${brow+1-profile.brow+slope}`}
              fill="none" stroke={profile.hair} strokeWidth={4} strokeLinecap="round"/>
            <defs><clipPath id={clip}><ellipse cx={eye} cy={eyeY} rx={eyeWidth} ry={face.eyeHeight}/></clipPath></defs>
            {face.eyeHeight > 0
              ? <><ellipse cx={eye} cy={eyeY} rx={eyeWidth} ry={face.eyeHeight} fill="#eee5d7" stroke="#333039" strokeWidth={2.2}/>
                <g clipPath={`url(#${clip})`}>
                  <ellipse cx={eye+face.gaze} cy={eyeY+1} rx={4.7} ry={6} fill="#333039"/>
                  <circle cx={eye+face.gaze+1} cy={eyeY-1} r={1.4} fill="white"/>
                </g></>
              : <path d={`M ${eye-eyeWidth} ${eyeY} H ${eye+eyeWidth}`} stroke="#333039" strokeWidth={2.2} strokeLinecap="round"/>}
          </g>;
        })}
        {profile.eyes.map(eye => <ellipse key={eye} cx={eye + (view === 'side' ? -9 : 0)} cy={eyeY+17}
          rx={8.5} ry={3.5} fill="#b7584d" opacity={face.blush}/>)}
        <path d={mouth} fill={upper === lower ? 'none' : '#522f36'} stroke={profile.lip} strokeWidth={2.2} strokeLinejoin="round"/>
        {teeth > 0 && <>
          <defs><clipPath id={`${clipPrefix}-mouth`}><path d={mouth}/></clipPath></defs>
          <rect x={x-width} y={y-10} width={2*width} height={10+(upper+lower)/4}
            clipPath={`url(#${clipPrefix}-mouth)`} fill="#eee5d7" opacity={teeth}/>
        </>}
      </g>
    </svg>
  </>;
}
