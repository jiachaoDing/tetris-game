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
  pinchDistance: number;
}

export interface HandMetrics {
  handDetected: boolean;
  pinchDistance: number | null;
  palmCenter: { x: number; y: number } | null;
  deltaX: number;
  deltaY: number;
  velocityX: number;
  velocityY: number;
}

export type GestureCommand = "move_left" | "move_right" | "rotate" | "soft_drop_burst" | "idle";

export interface GestureCooldownState {
  rotateUntil: number;
  lateralUntil: number;
  dropUntil: number;
}

export type GestureMachinePhase = "idle" | "tracking" | "pinch_armed" | "cooldown";

export interface GestureStateMachine {
  phase: GestureMachinePhase;
  cooldowns: GestureCooldownState;
  lastSeenAt: number | null;
}

export interface GestureDebugState {
  cameraReady: boolean;
  landmarkerReady: boolean;
  cameraError: string | null;
  handDetected: boolean;
  pinchDistance: number | null;
  palmCenter: { x: number; y: number } | null;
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
