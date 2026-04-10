import { METRIC_SMOOTHING_WINDOW } from "@/gesture/constants";
import type {
  FingerReachMetrics,
  HandFrame,
  HandMetrics,
  HandPoint,
  HandSample,
} from "@/gesture/types";
import { clamp } from "@/lib/clamp";

const PALM_INDICES = [0, 5, 9, 13, 17];
const THUMB_TIP_INDEX = 4;
const INDEX_TIP_INDEX = 8;
const MIDDLE_TIP_INDEX = 12;
const RING_TIP_INDEX = 16;
const PINKY_TIP_INDEX = 20;

interface Point2D {
  x: number;
  y: number;
}

function mirrorX(value: number): number {
  return 1 - value;
}

function toMirroredPoint(point: HandPoint): Point2D {
  return {
    x: mirrorX(point.x),
    y: point.y,
  };
}

function distance(a: Point2D, b: Point2D): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function averagePoint(points: HandPoint[]): Point2D {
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

function getPalmPoints(landmarks: HandPoint[]): HandPoint[] | null {
  const palmPoints = PALM_INDICES.map((index) => landmarks[index]).filter(Boolean) as HandPoint[];

  if (palmPoints.length !== PALM_INDICES.length) {
    return null;
  }

  return palmPoints;
}

function getPalmCenter(landmarks: HandPoint[]): Point2D | null {
  const palmPoints = getPalmPoints(landmarks);

  if (!palmPoints) {
    return null;
  }

  return averagePoint(palmPoints);
}

function getPalmSpanX(landmarks: HandPoint[]): number {
  const palmPoints = getPalmPoints(landmarks);

  if (!palmPoints) {
    return 0;
  }

  const mirroredXs = palmPoints.map((point) => mirrorX(point.x));

  return Math.max(...mirroredXs) - Math.min(...mirroredXs);
}

function getPalmSize(landmarks: HandPoint[], palmCenter: Point2D): number {
  const palmPoints = getPalmPoints(landmarks);

  if (!palmPoints) {
    return 0.01;
  }

  const totalDistance = palmPoints.reduce(
    (accumulator, point) => accumulator + distance(toMirroredPoint(point), palmCenter),
    0,
  );

  return Math.max(0.01, totalDistance / palmPoints.length);
}

function getFingerReach(landmarks: HandPoint[], palmCenter: Point2D, palmSize: number): FingerReachMetrics {
  const fingerTips = {
    index: landmarks[INDEX_TIP_INDEX],
    middle: landmarks[MIDDLE_TIP_INDEX],
    ring: landmarks[RING_TIP_INDEX],
    pinky: landmarks[PINKY_TIP_INDEX],
  };

  return {
    index: fingerTips.index ? distance(toMirroredPoint(fingerTips.index), palmCenter) / palmSize : 0,
    middle: fingerTips.middle ? distance(toMirroredPoint(fingerTips.middle), palmCenter) / palmSize : 0,
    ring: fingerTips.ring ? distance(toMirroredPoint(fingerTips.ring), palmCenter) / palmSize : 0,
    pinky: fingerTips.pinky ? distance(toMirroredPoint(fingerTips.pinky), palmCenter) / palmSize : 0,
  };
}

export function createHandSample(frame: HandFrame): HandSample | null {
  if (!frame.landmarks) {
    return null;
  }

  const palmCenter = getPalmCenter(frame.landmarks);

  const thumbTip = frame.landmarks[THUMB_TIP_INDEX];
  const indexTip = frame.landmarks[INDEX_TIP_INDEX];

  if (!thumbTip || !indexTip || !palmCenter) {
    return null;
  }

  return {
    timestamp: frame.timestamp,
    palmCenter,
    palmSpanX: getPalmSpanX(frame.landmarks),
    pinchDistance: distance(thumbTip, indexTip),
    trackingPoint: toMirroredPoint(indexTip),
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
      palmSpanX: null,
      trackingPoint: null,
      deltaX: 0,
      deltaY: 0,
      velocityX: 0,
      velocityY: 0,
      fingerReach: {
        index: 0,
        middle: 0,
        ring: 0,
        pinky: 0,
      },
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
  const averagePalmSpanX =
    smoothingSlice.reduce((accumulator, sample) => accumulator + sample.palmSpanX, 0) /
    smoothingSlice.length;
  const averageTrackingPoint = smoothingSlice.reduce(
    (accumulator, sample) => ({
      x: accumulator.x + sample.trackingPoint.x / smoothingSlice.length,
      y: accumulator.y + sample.trackingPoint.y / smoothingSlice.length,
    }),
    { x: 0, y: 0 },
  );

  const averagePinchDistance =
    smoothingSlice.reduce((accumulator, sample) => accumulator + sample.pinchDistance, 0) /
    smoothingSlice.length;
  const palmCenter = getPalmCenter(frame.landmarks);
  const palmSize = palmCenter ? getPalmSize(frame.landmarks, palmCenter) : 0.01;
  const fingerReach = palmCenter
    ? getFingerReach(frame.landmarks, palmCenter, palmSize)
    : {
        index: 0,
        middle: 0,
        ring: 0,
        pinky: 0,
      };

  return {
    handDetected: true,
    pinchDistance: clamp(averagePinchDistance, 0, 1),
    palmCenter: {
      x: clamp(averagePalmCenter.x, 0, 1),
      y: clamp(averagePalmCenter.y, 0, 1),
    },
    palmSpanX: clamp(averagePalmSpanX, 0, 1),
    trackingPoint: {
      x: clamp(averageTrackingPoint.x, 0, 1),
      y: clamp(averageTrackingPoint.y, 0, 1),
    },
    deltaX: last.trackingPoint.x - first.trackingPoint.x,
    deltaY: last.trackingPoint.y - first.trackingPoint.y,
    velocityX: (last.trackingPoint.x - first.trackingPoint.x) / deltaSeconds,
    velocityY: (last.trackingPoint.y - first.trackingPoint.y) / deltaSeconds,
    fingerReach,
  };
}
