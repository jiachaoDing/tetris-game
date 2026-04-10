import {
  FINGER_CURLED_REACH_THRESHOLD,
  FINGER_EXTENDED_REACH_THRESHOLD,
  OK_PINCH_DISTANCE_THRESHOLD,
} from "@/gesture/constants";
import type { GestureCommand, HandMetrics } from "@/gesture/types";

export function classifyGesture(metrics: HandMetrics): GestureCommand {
  if (
    !metrics.handDetected ||
    metrics.pinchDistance === null ||
    metrics.palmCenter === null ||
    metrics.trackingPoint === null
  ) {
    return "idle";
  }

  const { index, middle, ring, pinky } = metrics.fingerReach;
  const middleRingPinkyExtendedCount = [middle, ring, pinky].filter(
    (reach) => reach >= FINGER_EXTENDED_REACH_THRESHOLD,
  ).length;
  const isFist = [index, middle, ring, pinky].every(
    (reach) => reach <= FINGER_CURLED_REACH_THRESHOLD,
  );
  const isOkPose =
    metrics.pinchDistance <= OK_PINCH_DISTANCE_THRESHOLD && middleRingPinkyExtendedCount >= 2;

  if (isFist) {
    return "hard_drop";
  }

  if (isOkPose) {
    return "rotate";
  }

  return "idle";
}
