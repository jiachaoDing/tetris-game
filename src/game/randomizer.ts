import { PIECE_SEQUENCE } from "@/game/pieces";
import type { PieceType } from "@/game/types";

function shuffleBag(items: PieceType[]): PieceType[] {
  const copy = [...items];

  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
  }

  return copy;
}

export function ensureQueue(queue: PieceType[], minimum = PIECE_SEQUENCE.length): PieceType[] {
  const nextQueue = [...queue];

  while (nextQueue.length < minimum) {
    nextQueue.push(...shuffleBag(PIECE_SEQUENCE));
  }

  return nextQueue;
}
