import { PIECE_SEQUENCE } from "@/game/pieces";
import type { PieceType } from "@/game/types";

export type RandomSource = () => number;

export function createSeededRandom(seed: number): RandomSource {
  let state = seed >>> 0;

  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

function shuffleBag(items: PieceType[], random: RandomSource = Math.random): PieceType[] {
  const copy = [...items];

  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
  }

  return copy;
}

export function ensureQueue(
  queue: PieceType[],
  minimum = PIECE_SEQUENCE.length,
  random: RandomSource = Math.random,
): PieceType[] {
  const nextQueue = [...queue];

  while (nextQueue.length < minimum) {
    nextQueue.push(...shuffleBag(PIECE_SEQUENCE, random));
  }

  return nextQueue;
}
