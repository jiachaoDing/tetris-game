import { describe, expect, it } from "vitest";

import { getPalmStep } from "@/gesture/palm-step";

describe("getPalmStep", () => {
  it("does not move when the palm stays near the anchor", () => {
    expect(getPalmStep(0.5, 0.53).command).toBeNull();
  });

  it("moves left after crossing the left threshold", () => {
    expect(getPalmStep(0.5, 0.34).command).toBe("move_left");
  });

  it("moves right after crossing the right threshold", () => {
    expect(getPalmStep(0.5, 0.66).command).toBe("move_right");
  });

  it("clamps off-screen palm values into the active range", () => {
    expect(getPalmStep(0.5, -0.2).command).toBe("move_left");
    expect(getPalmStep(0.5, 1.2).command).toBe("move_right");
  });
});
