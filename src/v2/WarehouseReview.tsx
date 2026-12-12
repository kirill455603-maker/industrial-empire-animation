import type {ComponentProps} from 'react';
import {AbsoluteFill,Audio,Sequence,staticFile} from 'remotion';
import {PerformancePreview} from './PerformancePreview';
import {V2EndCard} from './EndCard';
import {END_CARD} from './end-card.mjs';
import story from './warehouse.json';
import {validateAdaptiveTimeline} from './adaptive-timing.mjs';

const edit=story.edit;
const end=story.frames-edit.in+edit.out;
export const reviewDuration=end+END_CARD.duration;

// Keep the scene clock on its original frames, including phonemes.
// A single PCM track spans the two cuts and the card.
export const WarehouseReview=(props:ComponentProps<typeof PerformancePreview>)=>{
  if(!props.warehouseCut || !props.mfaCandidate ||
     validateAdaptiveTimeline(props.adaptiveTimeline)!==story.frames || edit.card!==END_CARD.duration)
    throw new Error('Review requires the warehouse performance and matching card');
  return <AbsoluteFill>
    <Audio src={staticFile('v2-generated/review.wav')}/>
    <Sequence durationInFrames={edit.out}>
      <PerformancePreview {...props} delivery/>
    </Sequence>
    <Sequence from={edit.out} durationInFrames={story.frames-edit.in}>
      <PerformancePreview {...props} delivery offset={edit.in}/>
    </Sequence>
    <Sequence from={end} durationInFrames={END_CARD.duration}>
      <V2EndCard branded/>
    </Sequence>
  </AbsoluteFill>;
};
