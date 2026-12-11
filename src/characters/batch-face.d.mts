import type {View} from './rig-render-contract';

export function demoBlink(frame: number): number;

export function faceGeometry(view: View, options?: {
  emotion?: string;
  viseme?: string;
  previousViseme?: string;
  blend?: number;
  blink?: number;
  gaze?: number;
}): {
  browLift: number;
  browSlope: number;
  blush: number;
  eyeHeight: number;
  gaze: number;
  mouth: {width: number; upper: number; lower: number; teeth: number};
};
