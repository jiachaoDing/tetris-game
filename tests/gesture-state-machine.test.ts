import { describe, expect, it } from "vitest";

import {
  createGestureStateMachine,
  reduceGestureStateMachine,
} from "@/gesture/gesture-state-machine";

describe("gesture state machine", () => {
  it("emits rotate repeatedly while the OK pose is held", () => {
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
      { hasHand: true, rawCommand: "rotate" },
      1600,
    );
    const fourth = reduceGestureStateMachine(
      third.state,
      { hasHand: true, rawCommand: "rotate" },
      1700,
    );

    expect(first.command).toBe("rotate");
    expect(second.command).toBe("idle");
    expect(third.command).toBe("rotate");
    expect(fourth.command).toBe("idle");
  });

  it("emits hard_drop once until the fist is released", () => {
    const first = reduceGestureStateMachine(
      createGestureStateMachine(),
      { hasHand: true, rawCommand: "hard_drop" },
      1000,
    );
    const second = reduceGestureStateMachine(
      first.state,
      { hasHand: true, rawCommand: "hard_drop" },
      1100,
    );
    const third = reduceGestureStateMachine(
      second.state,
      { hasHand: true, rawCommand: "idle" },
      1400,
    );
    const fourth = reduceGestureStateMachine(
      third.state,
      { hasHand: true, rawCommand: "hard_drop" },
      1500,
    );

    expect(first.command).toBe("hard_drop");
    expect(second.command).toBe("idle");
    expect(fourth.command).toBe("hard_drop");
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
