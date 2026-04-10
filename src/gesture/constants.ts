export const HAND_LANDMARKER_WASM_BASE_URL =
  "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.34/wasm";
export const HAND_LANDMARKER_MODEL_ASSET_PATH =
  "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";

export const MAX_HANDS = 1;
export const MIN_HAND_DETECTION_CONFIDENCE = 0.55;
export const MIN_HAND_PRESENCE_CONFIDENCE = 0.55;
export const MIN_TRACKING_CONFIDENCE = 0.55;

export const PINCH_DISTANCE_THRESHOLD = 0.06;
export const LATERAL_DISTANCE_THRESHOLD = 0.035;
export const LATERAL_VELOCITY_THRESHOLD = 0.22;
export const DOWNWARD_DISTANCE_THRESHOLD = 0.05;
export const DOWNWARD_VELOCITY_THRESHOLD = 0.42;

export const METRIC_HISTORY_SIZE = 6;
export const METRIC_SMOOTHING_WINDOW = 4;
export const DEBOUNCE_WINDOW_MS = 110;
export const ROTATE_COOLDOWN_MS = 520;
export const LATERAL_MOVE_COOLDOWN_MS = 180;
export const DROP_COOLDOWN_MS = 260;
export const LOST_HAND_RESET_MS = 420;
export const DROP_BURST_STEPS = 4;
