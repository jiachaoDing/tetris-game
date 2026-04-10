"use client";

import { useEffect, useRef } from "react";

import { DebugPanel } from "@/components/debug-panel";
import { GameCanvas } from "@/components/game-canvas";
import { NextPiecePreview } from "@/components/next-piece-preview";
import { WebcamPreview } from "@/components/webcam-preview";
import { getPalmStep } from "@/gesture/palm-step";
import { useHandGestureControls } from "@/hooks/use-hand-gesture-controls";
import { useKeyboardControls } from "@/hooks/use-keyboard-controls";
import { useTetrisGame } from "@/hooks/use-tetris-game";

interface TetrisDemoProps {
  initialSeed: number;
}

export function TetrisDemo({ initialSeed }: TetrisDemoProps) {
  const { gameState, dispatchCommand } = useTetrisGame(initialSeed);
  const { videoRef, latestFrame, latestCommand, debugState } = useHandGestureControls();
  const lastHandledGestureAt = useRef<number | null>(null);
  const palmAnchorRef = useRef<number | null>(null);

  useKeyboardControls(dispatchCommand);

  useEffect(() => {
    if (latestCommand === "idle" || debugState.emittedAt === null) {
      return;
    }

    if (lastHandledGestureAt.current === debugState.emittedAt) {
      return;
    }

    lastHandledGestureAt.current = debugState.emittedAt;
    dispatchCommand(latestCommand);
  }, [dispatchCommand, latestCommand, debugState.emittedAt]);

  useEffect(() => {
    if (
      !debugState.handDetected ||
      debugState.palmCenter === null ||
      latestCommand === "rotate" ||
      latestCommand === "hard_drop"
    ) {
      palmAnchorRef.current = null;
      return;
    }

    if (palmAnchorRef.current === null) {
      palmAnchorRef.current = debugState.palmCenter.x;
      return;
    }

    const step = getPalmStep(palmAnchorRef.current, debugState.palmCenter.x);

    if (step.command !== null) {
      dispatchCommand(step.command);
      palmAnchorRef.current = debugState.palmCenter.x;
    }
  }, [dispatchCommand, debugState.handDetected, debugState.palmCenter, latestCommand]);

  return (
    <main className="pageShell">
      <div className="gameLayout">
        
        {/* Left Sidebar: Branding, Stats, Next Piece, Controls */}
        <aside className="sidebar leftSidebar">
          <div className="brand">
            <p className="eyebrow">Project Genesis</p>
            <h1>Tetris.AI</h1>
          </div>

          <div className="statsContainer">
            <article className="statCard glass-panel">
              <span>Score</span>
              <strong>{gameState.score}</strong>
            </article>
            <article className="statCard glass-panel">
              <span>Lines</span>
              <strong>{gameState.linesCleared}</strong>
            </article>
            <article className="statCard glass-panel">
              <span>Level</span>
              <strong>{gameState.level}</strong>
            </article>
          </div>

          <NextPiecePreview pieceType={gameState.nextQueue[0] ?? null} />

          <div className="helpCard glass-panel">
            <h3>Controls</h3>
            <div className="helpText">
              <div className="helpItem">
                <div className="helpIcon">⌨️</div>
                <p><strong>Keyboard:</strong> Left/Right/Up/Down arrows to move, Space to drop, Enter to pause, R to restart.</p>
              </div>
              <div className="helpItem">
                <div className="helpIcon">✋</div>
                <p><strong>Gesture:</strong> Shift palm left/right for movement, hold OK sign to rotate, fist to hard drop.</p>
              </div>
            </div>
          </div>
        </aside>

        {/* Center: Main Game Stage */}
        <main className="gameMain">
          <div className="gameStage">
            <div className="gameCanvasFrame">
              <GameCanvas gameState={gameState} />
            </div>
          </div>
          
          <div className="gameControls">
            <button type="button" className="primaryButton" onClick={() => dispatchCommand("restart")}>
              Initialize Restart
            </button>
          </div>
        </main>

        {/* Right Sidebar: Debug Info */}
        <aside className="sidebar rightSidebar">
          {/* Webcam / Hand Tracking Feed */}
          <div className="cameraCard glass-panel">
            <div className="cameraHeader">
              <span className="cameraTitle">Sensor Feed</span>
              <span className={`cameraStatus ${debugState.handDetected ? 'status-active' : 'status-scanning'}`}>
                {debugState.handDetected ? 'TRACKING' : 'SCANNING'}
              </span>
            </div>
            <WebcamPreview
              videoRef={videoRef}
              landmarks={latestFrame?.landmarks ?? null}
              className="cameraContainer"
            />
          </div>

          <DebugPanel debugState={debugState} />
        </aside>
        
      </div>
    </main>
  );
}
