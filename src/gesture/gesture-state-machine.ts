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
  };
}

function resolveCooldownPhase(state: GestureStateMachine, now: number): GestureMachinePhase {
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
          phase: resolveCooldownPhase(state, now),
        },
      };
    }

    return {
      command: "idle",
      state: {
        phase: "idle",
        cooldowns: state.cooldowns,
        lastSeenAt: null,
      },
    };
  }

  const nextState: GestureStateMachine = {
    ...state,
    lastSeenAt: now,
    phase: state.phase === "idle" ? "tracking" : state.phase,
  };

  if (input.rawCommand === "rotate") {
    if (nextState.phase !== "pinch_armed" && now >= nextState.cooldowns.rotateUntil) {
      return {
        command: "rotate",
        state: {
          ...nextState,
          phase: "pinch_armed",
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
        phase: "pinch_armed",
      },
    };
  }

  if (nextState.phase === "pinch_armed") {
    nextState.phase = resolveCooldownPhase(nextState, now);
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

  if (input.rawCommand === "soft_drop_burst") {
    if (now >= nextState.cooldowns.dropUntil) {
      return {
        command: "soft_drop_burst",
        state: {
          ...nextState,
          phase: "cooldown",
          cooldowns: {
            ...nextState.cooldowns,
            dropUntil: now + DROP_COOLDOWN_MS,
          },
        },
      };
    }
  }

  return {
    command: "idle",
    state: {
      ...nextState,
      phase: resolveCooldownPhase(nextState, now),
    },
  };
}
