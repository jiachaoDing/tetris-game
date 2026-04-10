"use client";

import type { GestureDebugState } from "@/gesture/types";

interface DebugPanelProps {
  debugState: GestureDebugState;
}

function formatNumber(value: number | null, digits = 3): string {
  if (value === null) {
    return "--";
  }

  return value.toFixed(digits);
}

export function DebugPanel({ debugState }: DebugPanelProps) {
  return (
    <section className="debugPanel">
      <h2>Gesture Debug</h2>
      <dl>
        <div>
          <dt>camera</dt>
          <dd>{debugState.cameraReady ? "ready" : "waiting"}</dd>
        </div>
        <div>
          <dt>landmarker</dt>
          <dd>{debugState.landmarkerReady ? "ready" : "loading"}</dd>
        </div>
        <div>
          <dt>error</dt>
          <dd>{debugState.cameraError ?? "--"}</dd>
        </div>
        <div>
          <dt>hand</dt>
          <dd>{debugState.handDetected ? "detected" : "none"}</dd>
        </div>
        <div>
          <dt>raw</dt>
          <dd>{debugState.rawGesture}</dd>
        </div>
        <div>
          <dt>emitted</dt>
          <dd>{debugState.classifiedGesture}</dd>
        </div>
        <div>
          <dt>state</dt>
          <dd>{debugState.machineState}</dd>
        </div>
        <div>
          <dt>pinch</dt>
          <dd>{formatNumber(debugState.pinchDistance)}</dd>
        </div>
        <div>
          <dt>palm</dt>
          <dd>
            {debugState.palmCenter
              ? `${formatNumber(debugState.palmCenter.x, 2)}, ${formatNumber(debugState.palmCenter.y, 2)}`
              : "--"}
          </dd>
        </div>
        <div>
          <dt>vx</dt>
          <dd>{formatNumber(debugState.velocityX, 2)}</dd>
        </div>
        <div>
          <dt>vy</dt>
          <dd>{formatNumber(debugState.velocityY, 2)}</dd>
        </div>
        <div>
          <dt>rotate cd</dt>
          <dd>{Math.round(debugState.cooldowns.rotateMs)}ms</dd>
        </div>
        <div>
          <dt>move cd</dt>
          <dd>{Math.round(debugState.cooldowns.lateralMs)}ms</dd>
        </div>
        <div>
          <dt>drop cd</dt>
          <dd>{Math.round(debugState.cooldowns.dropMs)}ms</dd>
        </div>
      </dl>
    </section>
  );
}
