import {VoiceMatrix,type VoiceMatrixProps} from './v2/library/VoiceMatrix';
import {WarehouseProbe} from './v2/library/WarehouseProbe';
import type {WarehouseProbeProps} from './v2/library/WarehouseProbe';
import {LibraryReview} from './v2/library/LibraryReview';
import {WarehouseReview,reviewDuration} from './v2/WarehouseReview';
import {Composition} from 'remotion';
import {Smoke} from './Smoke';
import profile from './profile.json';
import {DimaPrototype} from './characters/DimaPrototype';
import {DimaHandSheet} from './characters/DimaHandSheet';
import {PetrovichModelSheet} from './characters/PetrovichModelSheet';
import {PetrovichRigTest} from './characters/PetrovichRigTest';
import {PROTOTYPE_CLOCK,DRAFT_CLOCK} from './characters/prototype-clock.mjs';
import {CharacterBatchMotion} from './characters/CharacterBatchMotion';
import {CharacterBatchSheet} from './characters/CharacterBatchSheet';
import {CharacterPoseSheet, POSE_SHEET_FRAMES} from './characters/CharacterPoseSheet';
import {CharacterFaceSheet, FACE_SHEET_FRAMES} from './characters/CharacterFaceSheet';

import {StyleProbe,V2ExpressionSheet,V2ShoulderSheet} from './v2/StyleProbe';

import {PerformancePreview} from './v2/PerformancePreview';
import {validateAdaptiveTimeline} from './v2/adaptive-timing.mjs';

import {V2WorkshopSheet} from './v2/Workshop';
import {V2EndCard} from './v2/EndCard';
import {END_CARD} from './v2/end-card.mjs';

export const Root = () => (
  <>
  <Composition id="V2VoiceMatrix" component={VoiceMatrix} width={540} height={960} fps={30} durationInFrames={930} defaultProps={{clips:[] as VoiceMatrixProps["clips"]}}/>
  <Composition id="V2WarehouseProbe" component={WarehouseProbe} width={540} height={960} fps={30} durationInFrames={240} defaultProps={{frames:[] as WarehouseProbeProps["frames"]}}/>
  <Composition id="V2LibraryReview" component={LibraryReview} width={1080} height={1920} fps={30} durationInFrames={182}/>
  <Composition id="V2WarehouseReview" component={WarehouseReview} width={1080} height={1920} fps={30} durationInFrames={reviewDuration}/>
  <Composition id="V2EndCard" component={V2EndCard} width={END_CARD.width} height={END_CARD.height} fps={END_CARD.fps} durationInFrames={END_CARD.duration}/>
  <Composition id="V2WorkshopSheet" component={V2WorkshopSheet} width={1080} height={1920} fps={30} durationInFrames={1}/>
  <Composition id="V2QwenAdaptiveDraft" component={PerformancePreview} width={1080} height={1920} fps={30} durationInFrames={450} defaultProps={{voiceSource:"qwen",frameStep:1}} calculateMetadata={({props})=>({durationInFrames:props.adaptiveTimeline===undefined?450:validateAdaptiveTimeline(props.adaptiveTimeline)})}/>
  <Composition id="V2SceneReview" component={PerformancePreview} width={1080} height={1920} fps={30} durationInFrames={450} defaultProps={{voiceFrames:[] as number[],voiceSource:"piper",frameStep:1,sceneMix:false}}/>
  <Composition id="V2VoicedPreview" component={PerformancePreview} width={540} height={960} fps={15} durationInFrames={225} defaultProps={{voiceFrames:[] as number[]}}/>
  <Composition id="V2PerformancePreview" component={PerformancePreview} width={540} height={960} fps={15} durationInFrames={225}/>
  <Composition id="V2ShoulderSheet" component={V2ShoulderSheet} width={1080} height={1920} fps={30} durationInFrames={1}/>
  <Composition id="V2ExpressionSheet" component={V2ExpressionSheet} width={1080} height={1920} fps={30} durationInFrames={1}/>
  <Composition id="V2StyleProbe" component={StyleProbe} width={1080} height={1920} fps={30} durationInFrames={1}/>
  <Composition id={profile.id} component={Smoke} width={profile.width}
    height={profile.height} fps={profile.fps} durationInFrames={profile.durationInFrames} />
  <Composition id="DimaPrototype" component={DimaPrototype} width={1080} height={1920} fps={PROTOTYPE_CLOCK.fps} durationInFrames={PROTOTYPE_CLOCK.frames} defaultProps={{frameStep:1}}/>
  <Composition id="DimaCP2" component={DimaPrototype} width={1080} height={1920} fps={PROTOTYPE_CLOCK.fps} durationInFrames={PROTOTYPE_CLOCK.frames} defaultProps={{frameStep:1,faceReview:true}}/>
  <Composition id="DimaDraft" component={DimaPrototype} width={1080} height={1920} fps={DRAFT_CLOCK.fps} durationInFrames={DRAFT_CLOCK.frames} defaultProps={{frameStep:DRAFT_CLOCK.step}}/>
  <Composition id="DimaHandSheet" component={DimaHandSheet} width={1080} height={1920} fps={30} durationInFrames={1}/>
  <Composition id="PetrovichModelSheet" component={PetrovichModelSheet} width={1080} height={1920} fps={30} durationInFrames={1}/>
  <Composition id="PetrovichRigTest" component={PetrovichRigTest} width={1080} height={1920} fps={PROTOTYPE_CLOCK.fps} durationInFrames={PROTOTYPE_CLOCK.frames} defaultProps={{frameStep:1}}/>
  <Composition id="PetrovichDraft" component={PetrovichRigTest} width={1080} height={1920} fps={DRAFT_CLOCK.fps} durationInFrames={DRAFT_CLOCK.frames} defaultProps={{frameStep:DRAFT_CLOCK.step}}/>
  <Composition id="CharacterBatchSheet" component={CharacterBatchSheet} width={1080} height={1920} fps={30} durationInFrames={1}/>
  <Composition id="CharacterFaceSheet" component={CharacterFaceSheet} width={1080} height={1920} fps={30} durationInFrames={FACE_SHEET_FRAMES}/>
  <Composition id="CharacterBodyPoseSheet" component={CharacterPoseSheet} width={1080} height={1920} fps={30} durationInFrames={POSE_SHEET_FRAMES} defaultProps={{body:true}}/>
  <Composition id="CharacterPoseSheet" component={CharacterPoseSheet} width={1080} height={1920} fps={30} durationInFrames={POSE_SHEET_FRAMES}/>
  <Composition id="CharacterBatchMotion" component={CharacterBatchMotion} width={1080} height={1920} fps={PROTOTYPE_CLOCK.fps} durationInFrames={PROTOTYPE_CLOCK.frames} defaultProps={{frameStep:1}}/>
  <Composition id="CharacterRunDraft" component={CharacterBatchMotion} width={1080} height={1920} fps={DRAFT_CLOCK.fps} durationInFrames={23} defaultProps={{frameStep:DRAFT_CLOCK.step,run:true}}/>
  <Composition id="CharacterBatchDraft" component={CharacterBatchMotion} width={1080} height={1920} fps={DRAFT_CLOCK.fps} durationInFrames={DRAFT_CLOCK.frames} defaultProps={{frameStep:DRAFT_CLOCK.step}}/>
  </>
);
