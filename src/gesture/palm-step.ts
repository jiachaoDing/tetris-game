import { clamp } from "@/lib/clamp";

import {
  PALM_X_ACTIVE_MAX,
  PALM_X_ACTIVE_MIN,
  PALM_X_STEP_THRESHOLD,
} from "@/gesture/constants";

export interface PalmStepResult {
  command: "move_left" | "move_right" | null;
  normalizedPalmX: number;
}

export function getPalmStep(anchorPalmX: number, palmX: number): PalmStepResult {
  const normalizedAnchorX = clamp(
    (anchorPalmX - PALM_X_ACTIVE_MIN) / (PALM_X_ACTIVE_MAX - PALM_X_ACTIVE_MIN),
    0,
    1,
  );
  const normalizedPalmX = clamp(
    (palmX - PALM_X_ACTIVE_MIN) / (PALM_X_ACTIVE_MAX - PALM_X_ACTIVE_MIN),
    0,
    1,
  );
  const delta = normalizedPalmX - normalizedAnchorX;

  if (delta <= -PALM_X_STEP_THRESHOLD) {
    return {
      command: "move_left",
      normalizedPalmX,
    };
  }

  if (delta >= PALM_X_STEP_THRESHOLD) {
    return {
      command: "move_right",
      normalizedPalmX,
    };
  }

  return {
    command: null,
    normalizedPalmX,
  };
}
