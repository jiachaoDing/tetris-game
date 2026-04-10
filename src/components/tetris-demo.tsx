"use client";

import { useEffect, useRef } from "react";

import { DebugPanel } from "@/components/debug-panel";
import { GameCanvas } from "@/components/game-canvas";
import { WebcamPreview } from "@/components/webcam-preview";
import { DROP_BURST_STEPS } from "@/gesture/constants";
import { useHandGestureControls } from "@/hooks/use-hand-gesture-controls";
import { useKeyboardControls } from "@/hooks/use-keyboard-controls";
import { useTetrisGame } from "@/hooks/use-tetris-game";

export function TetrisDemo() {
  const { gameState, dispatchCommand } = useTetrisGame();
  const { videoRef, latestFrame, latestCommand, debugState } = useHandGestureControls();
  const lastHandledGestureAt = useRef<number | null>(null);

  useKeyboardControls(dispatchCommand);

  useEffect(() => {
    if (latestCommand === "idle" || debugState.emittedAt === null) {
      return;
    }

    if (lastHandledGestureAt.current === debugState.emittedAt) {
      return;
    }

    lastHandledGestureAt.current = debugState.emittedAt;

    if (latestCommand === "soft_drop_burst") {
      for (let index = 0; index < DROP_BURST_STEPS; index += 1) {
        dispatchCommand("soft_drop");
      }

      return;
    }

    dispatchCommand(latestCommand);
  }, [dispatchCommand, latestCommand, debugState.emittedAt]);

  return (
    <main className="pageShell">
      <section className="gamePanel">
        <div className="panelHeader">
          <div>
            <p className="eyebrow">MVP Demo</p>
            <h1>Gesture Controlled Tetris</h1>
          </div>
          <button type="button" className="secondaryButton" onClick={() => dispatchCommand("restart")}>
            Restart
          </button>
        </div>

        <div className="statsRow">
          <article className="statCard">
            <span>Score</span>
            <strong>{gameState.score}</strong>
          </article>
          <article className="statCard">
            <span>Lines</span>
            <strong>{gameState.linesCleared}</strong>
          </article>
          <article className="statCard">
            <span>Level</span>
            <strong>{gameState.level}</strong>
          </article>
        </div>

        <GameCanvas gameState={gameState} />

        <div className="helpText">
          <p>Keyboard: Left / Right / Up / Space / Down / Enter / R</p>
          <p>Gesture: move hand left or right, pinch to rotate, swipe down for a drop burst.</p>
        </div>
      </section>

      <aside className="sidePanel">
        <WebcamPreview videoRef={videoRef} landmarks={latestFrame?.landmarks ?? null} />
        <DebugPanel debugState={debugState} />
      </aside>
    </main>
  );
}
