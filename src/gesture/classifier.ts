import {
  DOWNWARD_DISTANCE_THRESHOLD,
  DOWNWARD_VELOCITY_THRESHOLD,
  LATERAL_DISTANCE_THRESHOLD,
  LATERAL_VELOCITY_THRESHOLD,
  PINCH_DISTANCE_THRESHOLD,
} from "@/gesture/constants";
import type { GestureCommand, HandMetrics } from "@/gesture/types";

export function classifyGesture(metrics: HandMetrics): GestureCommand {
  if (!metrics.handDetected || metrics.pinchDistance === null || metrics.palmCenter === null) {
    return "idle";
  }

  if (metrics.pinchDistance <= PINCH_DISTANCE_THRESHOLD) {
    return "rotate";
  }

  if (
    metrics.deltaY >= DOWNWARD_DISTANCE_THRESHOLD &&
    metrics.velocityY >= DOWNWARD_VELOCITY_THRESHOLD
  ) {
    return "soft_drop_burst";
  }

  if (
    Math.abs(metrics.deltaX) >= LATERAL_DISTANCE_THRESHOLD &&
    Math.abs(metrics.velocityX) >= LATERAL_VELOCITY_THRESHOLD
  ) {
    return metrics.deltaX < 0 ? "move_left" : "move_right";
  }

  return "idle";
}
