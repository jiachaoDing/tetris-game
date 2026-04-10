import {
  DROP_COOLDOWN_MS,
  LATERAL_MOVE_COOLDOWN_MS,
  LOST_HAND_RESET_MS,
  ROTATE_COOLDOWN_MS,
} from "@/gesture/constants";
import type {
  GestureCommand,
  GestureMachinePhase,
  GestureStateMachine,
} from "@/gesture/types";

export interface GestureStateMachineInput {
  hasHand: boolean;
  rawCommand: GestureCommand;
}

export interface GestureStateMachineOutput {
  command: GestureCommand;
  state: GestureStateMachine;
}

export function createGestureStateMachine(): GestureStateMachine {
  return {
    phase: "idle",
    cooldowns: {
      rotateUntil: 0,
      lateralUntil: 0,
      dropUntil: 0,
    },
    lastSeenAt: null,
    latchedCommand: null,
  };
}

function resolveTrackingPhase(state: GestureStateMachine, now: number): GestureMachinePhase {
  if (state.latchedCommand === "hard_drop") {
    return "pose_armed";
  }

  if (
    state.cooldowns.rotateUntil > now ||
    state.cooldowns.lateralUntil > now ||
    state.cooldowns.dropUntil > now
  ) {
    return "cooldown";
  }

  return "tracking";
}

export function reduceGestureStateMachine(
  state: GestureStateMachine,
  input: GestureStateMachineInput,
  now: number,
): GestureStateMachineOutput {
  if (!input.hasHand) {
    if (state.lastSeenAt !== null && now - state.lastSeenAt < LOST_HAND_RESET_MS) {
      return {
        command: "idle",
        state: {
          ...state,
          phase: resolveTrackingPhase(state, now),
        },
      };
    }

    return {
      command: "idle",
      state: {
        phase: "idle",
        cooldowns: state.cooldowns,
        lastSeenAt: null,
        latchedCommand: null,
      },
    };
  }

  const nextState: GestureStateMachine = {
    ...state,
    lastSeenAt: now,
    phase: state.phase === "idle" ? "tracking" : resolveTrackingPhase(state, now),
  };

  if (nextState.latchedCommand !== null && input.rawCommand !== nextState.latchedCommand) {
    nextState.latchedCommand = null;
  }

  if (input.rawCommand === "rotate") {
    if (now >= nextState.cooldowns.rotateUntil) {
      return {
        command: "rotate",
        state: {
          ...nextState,
          phase: "cooldown",
          cooldowns: {
            ...nextState.cooldowns,
            rotateUntil: now + ROTATE_COOLDOWN_MS,
          },
        },
      };
    }

    return {
      command: "idle",
      state: {
        ...nextState,
        phase: resolveTrackingPhase(nextState, now),
      },
    };
  }

  if (input.rawCommand === "hard_drop") {
    const hasReleasedPose = nextState.latchedCommand !== "hard_drop";
    nextState.latchedCommand = "hard_drop";

    if (hasReleasedPose && now >= nextState.cooldowns.dropUntil) {
      return {
        command: "hard_drop",
        state: {
          ...nextState,
          phase: "pose_armed",
          cooldowns: {
            ...nextState.cooldowns,
            dropUntil: now + DROP_COOLDOWN_MS,
          },
        },
      };
    }

    return {
      command: "idle",
      state: {
        ...nextState,
        phase: "pose_armed",
      },
    };
  }

  if (input.rawCommand === "move_left" || input.rawCommand === "move_right") {
    if (now >= nextState.cooldowns.lateralUntil) {
      return {
        command: input.rawCommand,
        state: {
          ...nextState,
          phase: "cooldown",
          cooldowns: {
            ...nextState.cooldowns,
            lateralUntil: now + LATERAL_MOVE_COOLDOWN_MS,
          },
        },
      };
    }
  }

  return {
    command: "idle",
    state: {
      ...nextState,
      phase: resolveTrackingPhase(nextState, now),
    },
  };
}
