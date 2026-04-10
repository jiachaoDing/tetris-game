import { describe, expect, it } from "vitest";

import { classifyGesture } from "@/gesture/classifier";
import type { HandMetrics } from "@/gesture/types";

function createMetrics(overrides: Partial<HandMetrics>): HandMetrics {
  return {
    handDetected: true,
    pinchDistance: 0.2,
    palmCenter: { x: 0.5, y: 0.5 },
    deltaX: 0,
    deltaY: 0,
    velocityX: 0,
    velocityY: 0,
    ...overrides,
  };
}

describe("classifyGesture", () => {
  it("emits rotate for a pinch", () => {
    expect(classifyGesture(createMetrics({ pinchDistance: 0.03 }))).toBe("rotate");
  });

  it("emits move_left for a left swipe", () => {
    expect(classifyGesture(createMetrics({ deltaX: -0.08, velocityX: -0.5 }))).toBe("move_left");
  });

  it("emits move_right for a right swipe", () => {
    expect(classifyGesture(createMetrics({ deltaX: 0.08, velocityX: 0.5 }))).toBe("move_right");
  });

  it("emits soft_drop_burst for a downward swipe", () => {
    expect(classifyGesture(createMetrics({ deltaY: 0.1, velocityY: 0.7 }))).toBe(
      "soft_drop_burst",
    );
  });

  it("stays idle below thresholds", () => {
    expect(classifyGesture(createMetrics({ deltaX: 0.01, velocityX: 0.05 }))).toBe("idle");
  });
});
