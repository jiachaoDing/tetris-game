import { describe, expect, it } from "vitest";

import { createSeededRandom, ensureQueue } from "@/game/randomizer";

describe("createSeededRandom", () => {
  it("produces the same queue for the same seed", () => {
    const firstQueue = ensureQueue([], undefined, createSeededRandom(12345));
    const secondQueue = ensureQueue([], undefined, createSeededRandom(12345));

    expect(firstQueue).toEqual(secondQueue);
  });

  it("produces different queues for different seeds", () => {
    const firstQueue = ensureQueue([], undefined, createSeededRandom(12345));
    const secondQueue = ensureQueue([], undefined, createSeededRandom(67890));

    expect(firstQueue).not.toEqual(secondQueue);
  });
});
