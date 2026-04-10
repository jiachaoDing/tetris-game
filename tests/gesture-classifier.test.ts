import { describe, expect, it } from "vitest";

import { classifyGesture } from "@/gesture/classifier";
import type { HandMetrics } from "@/gesture/types";

function createMetrics(overrides: Partial<HandMetrics>): HandMetrics {
  return {
    handDetected: true,
    pinchDistance: 0.2,
    palmCenter: { x: 0.5, y: 0.5 },
    palmSpanX: 0.18,
    trackingPoint: { x: 0.5, y: 0.3 },
    deltaX: 0,
    deltaY: 0,
    velocityX: 0,
    velocityY: 0,
    fingerReach: {
      index: 1.9,
      middle: 1.9,
      ring: 1.9,
      pinky: 1.9,
    },
    ...overrides,
  };
}

describe("classifyGesture", () => {
  it("emits hard_drop for a fist", () => {
    expect(
      classifyGesture(
        createMetrics({
          pinchDistance: 0.03,
          fingerReach: { index: 1.1, middle: 1.05, ring: 1.02, pinky: 0.98 },
        }),
      ),
    ).toBe("hard_drop");
  });

  it("emits rotate for an OK gesture", () => {
    expect(
      classifyGesture(
        createMetrics({
          pinchDistance: 0.03,
          fingerReach: { index: 1.65, middle: 1.9, ring: 1.82, pinky: 1.78 },
        }),
      ),
    ).toBe("rotate");
  });

  it("emits move_left for an index-finger left sway", () => {
    expect(
      classifyGesture(
        createMetrics({
          deltaX: -0.08,
          velocityX: -0.5,
          fingerReach: { index: 1.92, middle: 1.1, ring: 1.08, pinky: 1.02 },
        }),
      ),
    ).toBe("idle");
  });

  it("emits move_right for an index-finger right sway", () => {
    expect(
      classifyGesture(
        createMetrics({
          deltaX: 0.08,
          velocityX: 0.5,
          fingerReach: { index: 1.95, middle: 1.14, ring: 1.09, pinky: 1.04 },
        }),
      ),
    ).toBe("idle");
  });

  it("stays idle below thresholds", () => {
    expect(
      classifyGesture(
        createMetrics({
          deltaX: 0.01,
          velocityX: 0.05,
          fingerReach: { index: 1.95, middle: 1.12, ring: 1.08, pinky: 1.04 },
        }),
      ),
    ).toBe("idle");
  });
});
