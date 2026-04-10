import { METRIC_SMOOTHING_WINDOW } from "@/gesture/constants";
import type { HandFrame, HandMetrics, HandPoint, HandSample } from "@/gesture/types";
import { clamp } from "@/lib/clamp";

const PALM_INDICES = [0, 5, 9, 13, 17];
const THUMB_TIP_INDEX = 4;
const INDEX_TIP_INDEX = 8;

function mirrorX(value: number): number {
  return 1 - value;
}

function distance(a: HandPoint, b: HandPoint): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function averagePoint(points: HandPoint[]): { x: number; y: number } {
  const total = points.reduce(
    (accumulator, point) => ({
      x: accumulator.x + mirrorX(point.x),
      y: accumulator.y + point.y,
    }),
    { x: 0, y: 0 },
  );

  return {
    x: total.x / points.length,
    y: total.y / points.length,
  };
}

export function createHandSample(frame: HandFrame): HandSample | null {
  if (!frame.landmarks) {
    return null;
  }

  const palmPoints = PALM_INDICES.map((index) => frame.landmarks?.[index]).filter(
    Boolean,
  ) as HandPoint[];

  if (palmPoints.length !== PALM_INDICES.length) {
    return null;
  }

  const thumbTip = frame.landmarks[THUMB_TIP_INDEX];
  const indexTip = frame.landmarks[INDEX_TIP_INDEX];

  if (!thumbTip || !indexTip) {
    return null;
  }

  return {
    timestamp: frame.timestamp,
    palmCenter: averagePoint(palmPoints),
    pinchDistance: distance(thumbTip, indexTip),
  };
}

export function trimHandSamples(history: HandSample[], maxSize: number): HandSample[] {
  if (history.length <= maxSize) {
    return history;
  }

  return history.slice(history.length - maxSize);
}

export function deriveHandMetrics(history: HandSample[], frame: HandFrame): HandMetrics {
  if (!frame.landmarks || history.length === 0) {
    return {
      handDetected: false,
      pinchDistance: null,
      palmCenter: null,
      deltaX: 0,
      deltaY: 0,
      velocityX: 0,
      velocityY: 0,
    };
  }

  const smoothingSlice = history.slice(-METRIC_SMOOTHING_WINDOW);
  const first = smoothingSlice[0];
  const last = smoothingSlice[smoothingSlice.length - 1];
  const deltaTimeMs = Math.max(16, last.timestamp - first.timestamp);
  const deltaSeconds = deltaTimeMs / 1000;

  const averagePalmCenter = smoothingSlice.reduce(
    (accumulator, sample) => ({
      x: accumulator.x + sample.palmCenter.x / smoothingSlice.length,
      y: accumulator.y + sample.palmCenter.y / smoothingSlice.length,
    }),
    { x: 0, y: 0 },
  );

  const averagePinchDistance =
    smoothingSlice.reduce((accumulator, sample) => accumulator + sample.pinchDistance, 0) /
    smoothingSlice.length;

  return {
    handDetected: true,
    pinchDistance: clamp(averagePinchDistance, 0, 1),
    palmCenter: {
      x: clamp(averagePalmCenter.x, 0, 1),
      y: clamp(averagePalmCenter.y, 0, 1),
    },
    deltaX: last.palmCenter.x - first.palmCenter.x,
    deltaY: last.palmCenter.y - first.palmCenter.y,
    velocityX: (last.palmCenter.x - first.palmCenter.x) / deltaSeconds,
    velocityY: (last.palmCenter.y - first.palmCenter.y) / deltaSeconds,
  };
}
