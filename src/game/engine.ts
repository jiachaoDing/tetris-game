import {
  BOARD_WIDTH,
  GRAVITY_STEP_MS,
  INITIAL_GRAVITY_MS,
  MIN_GRAVITY_MS,
  SCORE_PER_HARD_DROP,
  SCORE_PER_SOFT_DROP,
} from "@/game/constants";
import { clearCompletedLines, createEmptyBoard, mergePieceIntoBoard } from "@/game/board";
import { hasCollision } from "@/game/collision";
import { PIECE_MATRICES } from "@/game/pieces";
import { ensureQueue, type RandomSource } from "@/game/randomizer";
import { rotateMatrixClockwise } from "@/game/rotation";
import type { ActivePiece, GameCommand, GameState, PieceType } from "@/game/types";

function createActivePiece(type: PieceType): ActivePiece {
  const matrix = PIECE_MATRICES[type].map((row) => [...row]);
  const spawnX = Math.floor((BOARD_WIDTH - matrix[0].length) / 2);

  return {
    type,
    matrix,
    x: spawnX,
    y: 0,
  };
}

function spawnNextPiece(state: Omit<GameState, "activePiece">): GameState {
  const refilledQueue = ensureQueue(state.nextQueue);
  const [nextType, ...remainingQueue] = refilledQueue;
  const activePiece = createActivePiece(nextType);
  const isGameOver = hasCollision(state.board, activePiece);

  return {
    ...state,
    activePiece,
    nextQueue: ensureQueue(remainingQueue),
    isGameOver,
  };
}

function lockPiece(state: GameState): GameState {
  const mergedBoard = mergePieceIntoBoard(state.board, state.activePiece);
  const { board, clearedLines, scoreDelta } = clearCompletedLines(mergedBoard);
  const linesCleared = state.linesCleared + clearedLines;
  const level = Math.floor(linesCleared / 10) + 1;

  return spawnNextPiece({
    board,
    nextQueue: state.nextQueue,
    score: state.score + scoreDelta,
    linesCleared,
    level,
    isGameOver: false,
  });
}

function movePiece(state: GameState, offsetX: number, offsetY: number): GameState {
  const movedPiece: ActivePiece = {
    ...state.activePiece,
    x: state.activePiece.x + offsetX,
    y: state.activePiece.y + offsetY,
  };

  if (hasCollision(state.board, movedPiece)) {
    if (offsetY > 0) {
      return lockPiece(state);
    }

    return state;
  }

  return {
    ...state,
    activePiece: movedPiece,
  };
}

function rotatePiece(state: GameState): GameState {
  const rotatedMatrix = rotateMatrixClockwise(state.activePiece.matrix);
  const kickOffsets = [0, -1, 1, -2, 2];

  for (const offsetX of kickOffsets) {
    const rotatedPiece: ActivePiece = {
      ...state.activePiece,
      matrix: rotatedMatrix,
      x: state.activePiece.x + offsetX,
    };

    if (!hasCollision(state.board, rotatedPiece)) {
      return {
        ...state,
        activePiece: rotatedPiece,
      };
    }
  }

  return state;
}

function hardDrop(state: GameState): GameState {
  let nextState = state;
  let droppedRows = 0;

  while (true) {
    const movedPiece: ActivePiece = {
      ...nextState.activePiece,
      y: nextState.activePiece.y + 1,
    };

    if (hasCollision(nextState.board, movedPiece)) {
      const lockedState = lockPiece(nextState);

      return {
        ...lockedState,
        score: lockedState.score + droppedRows * SCORE_PER_HARD_DROP,
      };
    }

    nextState = {
      ...nextState,
      activePiece: movedPiece,
    };
    droppedRows += 1;
  }
}

export function createGameState(random: RandomSource = Math.random): GameState {
  const initialQueue = ensureQueue([], undefined, random);

  return spawnNextPiece({
    board: createEmptyBoard(),
    nextQueue: initialQueue,
    score: 0,
    linesCleared: 0,
    level: 1,
    isGameOver: false,
  });
}

export function getGravityInterval(level: number): number {
  return Math.max(MIN_GRAVITY_MS, INITIAL_GRAVITY_MS - (level - 1) * GRAVITY_STEP_MS);
}

export function stepGame(state: GameState): GameState {
  return applyGameCommand(state, "tick");
}

export function applyGameCommand(state: GameState, command: GameCommand): GameState {
  if (command === "restart") {
    return createGameState();
  }

  if (state.isGameOver) {
    return state;
  }

  switch (command) {
    case "move_left":
      return movePiece(state, -1, 0);
    case "move_right":
      return movePiece(state, 1, 0);
    case "rotate":
      return rotatePiece(state);
    case "soft_drop": {
      const nextState = movePiece(state, 0, 1);

      if (nextState === state) {
        return state;
      }

      return {
        ...nextState,
        score: nextState.score + SCORE_PER_SOFT_DROP,
      };
    }
    case "hard_drop":
      return hardDrop(state);
    case "tick":
      return movePiece(state, 0, 1);
    default:
      return state;
  }
}
