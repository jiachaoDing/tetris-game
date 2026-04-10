import { DEBOUNCE_WINDOW_MS, METRIC_HISTORY_SIZE } from "@/gesture/constants";
import { classifyGesture } from "@/gesture/classifier";
import { createHandSample, deriveHandMetrics, trimHandSamples } from "@/gesture/hand-metrics";
import {
  createGestureStateMachine,
  reduceGestureStateMachine,
} from "@/gesture/gesture-state-machine";
import type {
  GestureCommand,
  GestureControllerOutput,
  GestureDebugState,
  GestureStateMachine,
  HandFrame,
  HandSample,
} from "@/gesture/types";

export class GestureController {
  private history: HandSample[] = [];

  private machine: GestureStateMachine = createGestureStateMachine();

  private pendingCommand: GestureCommand = "idle";

  private pendingSince = 0;

  reset(): void {
    this.history = [];
    this.machine = createGestureStateMachine();
    this.pendingCommand = "idle";
    this.pendingSince = 0;
  }

  update(frame: HandFrame, now: number): GestureControllerOutput {
    const sample = createHandSample(frame);

    if (!sample) {
      this.history = [];
    } else {
      this.history = trimHandSamples([...this.history, sample], METRIC_HISTORY_SIZE);
    }

    const metrics = deriveHandMetrics(this.history, frame);
    const rawCommand = classifyGesture(metrics);

    if (rawCommand !== this.pendingCommand) {
      this.pendingCommand = rawCommand;
      this.pendingSince = now;
    }

    const stableCommand =
      rawCommand === "idle" || now - this.pendingSince >= DEBOUNCE_WINDOW_MS ? rawCommand : "idle";

    const machineOutput = reduceGestureStateMachine(
      this.machine,
      {
        hasHand: metrics.handDetected,
        rawCommand: stableCommand,
      },
      now,
    );

    this.machine = machineOutput.state;

    const debug: Omit<GestureDebugState, "cameraReady" | "landmarkerReady" | "cameraError"> = {
      handDetected: metrics.handDetected,
      pinchDistance: metrics.pinchDistance,
      palmCenter: metrics.palmCenter,
      palmSpanX: metrics.palmSpanX,
      velocityX: metrics.velocityX,
      velocityY: metrics.velocityY,
      rawGesture: rawCommand,
      classifiedGesture: machineOutput.command,
      machineState: this.machine.phase,
      emittedAt: machineOutput.command === "idle" ? null : now,
      cooldowns: {
        rotateMs: Math.max(0, this.machine.cooldowns.rotateUntil - now),
        lateralMs: Math.max(0, this.machine.cooldowns.lateralUntil - now),
        dropMs: Math.max(0, this.machine.cooldowns.dropUntil - now),
      },
    };

    return {
      command: machineOutput.command,
      debug,
    };
  }
}
