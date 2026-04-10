export const HAND_LANDMARKER_WASM_BASE_URL =
  "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.34/wasm";
export const HAND_LANDMARKER_MODEL_ASSET_PATH =
  "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";

export const MAX_HANDS = 1;
export const MIN_HAND_DETECTION_CONFIDENCE = 0.55;
export const MIN_HAND_PRESENCE_CONFIDENCE = 0.55;
export const MIN_TRACKING_CONFIDENCE = 0.55;

export const OK_PINCH_DISTANCE_THRESHOLD = 0.045;
export const FINGER_EXTENDED_REACH_THRESHOLD = 1.7;
export const FINGER_CURLED_REACH_THRESHOLD = 1.28;
export const PALM_X_ACTIVE_MIN = 0.12;
export const PALM_X_ACTIVE_MAX = 0.88;
export const PALM_X_STEP_THRESHOLD = 0.12;

export const METRIC_HISTORY_SIZE = 6;
export const METRIC_SMOOTHING_WINDOW = 4;
export const DEBOUNCE_WINDOW_MS = 110;
export const ROTATE_COOLDOWN_MS = 520;
export const LATERAL_MOVE_COOLDOWN_MS = 180;
export const DROP_COOLDOWN_MS = 320;
export const LOST_HAND_RESET_MS = 420;
