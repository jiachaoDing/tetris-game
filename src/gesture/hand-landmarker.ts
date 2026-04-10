import {
  HAND_LANDMARKER_MODEL_ASSET_PATH,
  HAND_LANDMARKER_WASM_BASE_URL,
  MAX_HANDS,
  MIN_HAND_DETECTION_CONFIDENCE,
  MIN_HAND_PRESENCE_CONFIDENCE,
  MIN_TRACKING_CONFIDENCE,
} from "@/gesture/constants";
import type { HandFrame, HandPoint } from "@/gesture/types";

export interface HandLandmarkerService {
  init(): Promise<void>;
  detect(video: HTMLVideoElement, timestamp: number): HandFrame;
  dispose(): void;
}

interface LandmarkLike {
  x: number;
  y: number;
  z: number;
}

const SUPPRESSED_TFLITE_MESSAGES = [
  "INFO: Created TensorFlow Lite XNNPACK delegate for CPU.",
];

function shouldSuppressTfliteMessage(value: unknown): boolean {
  return typeof value === "string" && SUPPRESSED_TFLITE_MESSAGES.some((message) => value.includes(message));
}

function withSuppressedTfliteLogs<T>(callback: () => T): T {
  const originalConsoleError = console.error;
  const originalConsoleWarn = console.warn;

  console.error = (...args: unknown[]) => {
    if (args.some(shouldSuppressTfliteMessage)) {
      return;
    }

    originalConsoleError(...args);
  };

  console.warn = (...args: unknown[]) => {
    if (args.some(shouldSuppressTfliteMessage)) {
      return;
    }

    originalConsoleWarn(...args);
  };

  try {
    return callback();
  } finally {
    console.error = originalConsoleError;
    console.warn = originalConsoleWarn;
  }
}

export function createHandLandmarkerService(): HandLandmarkerService {
  let handLandmarker:
    | {
        detectForVideo(videoFrame: HTMLVideoElement, timestamp: number): {
          landmarks: LandmarkLike[][];
          handedness?: { categoryName?: string }[][];
        };
        close(): void;
      }
    | null = null;
  let firstDetectionPending = true;

  return {
    async init() {
      if (handLandmarker) {
        return;
      }

      const { FilesetResolver, HandLandmarker } = await import("@mediapipe/tasks-vision");
      const vision = await FilesetResolver.forVisionTasks(HAND_LANDMARKER_WASM_BASE_URL);

      handLandmarker = await withSuppressedTfliteLogs(() =>
        HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: HAND_LANDMARKER_MODEL_ASSET_PATH,
          },
          runningMode: "VIDEO",
          numHands: MAX_HANDS,
          minHandDetectionConfidence: MIN_HAND_DETECTION_CONFIDENCE,
          minHandPresenceConfidence: MIN_HAND_PRESENCE_CONFIDENCE,
          minTrackingConfidence: MIN_TRACKING_CONFIDENCE,
        }),
      );
    },

    detect(video, timestamp) {
      if (!handLandmarker) {
        return {
          timestamp,
          landmarks: null,
          handedness: null,
        };
      }

      const activeLandmarker = handLandmarker;
      const result = firstDetectionPending
        ? withSuppressedTfliteLogs(() => activeLandmarker.detectForVideo(video, timestamp))
        : activeLandmarker.detectForVideo(video, timestamp);

      firstDetectionPending = false;
      const landmarks = result.landmarks[0]?.map<HandPoint>((landmark) => ({
        x: landmark.x,
        y: landmark.y,
        z: landmark.z,
      })) ?? null;

      return {
        timestamp,
        landmarks,
        handedness: result.handedness?.[0]?.[0]?.categoryName ?? null,
      };
    },

    dispose() {
      handLandmarker?.close();
      handLandmarker = null;
      firstDetectionPending = true;
    },
  };
}
