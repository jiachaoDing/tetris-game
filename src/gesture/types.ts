export interface HandPoint {
  x: number;
  y: number;
  z: number;
}

export interface HandFrame {
  timestamp: number;
  landmarks: HandPoint[] | null;
  handedness: string | null;
}

export interface HandSample {
  timestamp: number;
  palmCenter: { x: number; y: number };
  palmSpanX: number;
  pinchDistance: number;
  trackingPoint: { x: number; y: number };
}

export interface FingerReachMetrics {
  index: number;
  middle: number;
  ring: number;
  pinky: number;
}

export interface HandMetrics {
  handDetected: boolean;
  pinchDistance: number | null;
  palmCenter: { x: number; y: number } | null;
  palmSpanX: number | null;
  trackingPoint: { x: number; y: number } | null;
  deltaX: number;
  deltaY: number;
  velocityX: number;
  velocityY: number;
  fingerReach: FingerReachMetrics;
}

export type GestureCommand = "move_left" | "move_right" | "rotate" | "hard_drop" | "idle";

export interface GestureCooldownState {
  rotateUntil: number;
  lateralUntil: number;
  dropUntil: number;
}

export type GestureMachinePhase = "idle" | "tracking" | "pose_armed" | "cooldown";

export interface GestureStateMachine {
  phase: GestureMachinePhase;
  cooldowns: GestureCooldownState;
  lastSeenAt: number | null;
  latchedCommand: GestureCommand | null;
}

export interface GestureDebugState {
  cameraReady: boolean;
  landmarkerReady: boolean;
  cameraError: string | null;
  handDetected: boolean;
  pinchDistance: number | null;
  palmCenter: { x: number; y: number } | null;
  palmSpanX: number | null;
  velocityX: number;
  velocityY: number;
  rawGesture: GestureCommand;
  classifiedGesture: GestureCommand;
  machineState: GestureMachinePhase;
  emittedAt: number | null;
  cooldowns: {
    rotateMs: number;
    lateralMs: number;
    dropMs: number;
  };
}

export interface GestureControllerOutput {
  command: GestureCommand;
  debug: Omit<GestureDebugState, "cameraReady" | "landmarkerReady" | "cameraError">;
}
