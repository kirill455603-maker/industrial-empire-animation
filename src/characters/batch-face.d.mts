import type {View} from './rig-render-contract';

export function demoBlink(frame: number): number;

export type FaceControls = {
  emotion?: string;
  previousEmotion?: string;
  emotionBlend?: number;
  viseme?: string;
  previousViseme?: string;
  blend?: number;
  blink?: number;
  gaze?: number;
};

export function faceGeometry(view: View, options?: FaceControls): {
  browLift: number;
  browSlope: number;
  blush: number;
  eyeHeight: number;
  gaze: number;
  mouth: {width: number; upper: number; lower: number; teeth: number};
};

export function sampleFaceReviewControls(frame:number, names:readonly string[], emotion:string, duration?:number):FaceControls;
