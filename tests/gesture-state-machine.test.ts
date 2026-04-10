import { describe, expect, it } from "vitest";

import {
  createGestureStateMachine,
  reduceGestureStateMachine,
} from "@/gesture/gesture-state-machine";

describe("gesture state machine", () => {
  it("emits rotate once until pinch is released", () => {
    const first = reduceGestureStateMachine(
      createGestureStateMachine(),
      { hasHand: true, rawCommand: "rotate" },
      1000,
    );
    const second = reduceGestureStateMachine(
      first.state,
      { hasHand: true, rawCommand: "rotate" },
      1100,
    );
    const third = reduceGestureStateMachine(
      second.state,
      { hasHand: true, rawCommand: "idle" },
      1600,
    );
    const fourth = reduceGestureStateMachine(
      third.state,
      { hasHand: true, rawCommand: "rotate" },
      1700,
    );

    expect(first.command).toBe("rotate");
    expect(second.command).toBe("idle");
    expect(fourth.command).toBe("rotate");
  });

  it("throttles lateral moves during cooldown", () => {
    const first = reduceGestureStateMachine(
      createGestureStateMachine(),
      { hasHand: true, rawCommand: "move_left" },
      1000,
    );
    const second = reduceGestureStateMachine(
      first.state,
      { hasHand: true, rawCommand: "move_left" },
      1080,
    );
    const third = reduceGestureStateMachine(
      second.state,
      { hasHand: true, rawCommand: "move_left" },
      1220,
    );

    expect(first.command).toBe("move_left");
    expect(second.command).toBe("idle");
    expect(third.command).toBe("move_left");
  });

  it("returns to idle after the hand is lost long enough", () => {
    const first = reduceGestureStateMachine(
      createGestureStateMachine(),
      { hasHand: true, rawCommand: "idle" },
      1000,
    );
    const second = reduceGestureStateMachine(
      first.state,
      { hasHand: false, rawCommand: "idle" },
      1100,
    );
    const third = reduceGestureStateMachine(
      second.state,
      { hasHand: false, rawCommand: "idle" },
      1600,
    );

    expect(second.state.phase).not.toBe("idle");
    expect(third.state.phase).toBe("idle");
  });
});
