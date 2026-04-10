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

  return {
    async init() {
      if (handLandmarker) {
        return;
      }

      const { FilesetResolver, HandLandmarker } = await import("@mediapipe/tasks-vision");
      const vision = await FilesetResolver.forVisionTasks(HAND_LANDMARKER_WASM_BASE_URL);

      handLandmarker = await HandLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: HAND_LANDMARKER_MODEL_ASSET_PATH,
        },
        runningMode: "VIDEO",
        numHands: MAX_HANDS,
        minHandDetectionConfidence: MIN_HAND_DETECTION_CONFIDENCE,
        minHandPresenceConfidence: MIN_HAND_PRESENCE_CONFIDENCE,
        minTrackingConfidence: MIN_TRACKING_CONFIDENCE,
      });
    },

    detect(video, timestamp) {
      if (!handLandmarker) {
        return {
          timestamp,
          landmarks: null,
          handedness: null,
        };
      }

      const result = handLandmarker.detectForVideo(video, timestamp);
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
    },
  };
}
