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
  const getStatusClass = (isReady: boolean, isError = false) => {
    if (isError) return "debug-error";
    return isReady ? "debug-ready" : "debug-waiting";
  };

  return (
    <section className="debugPanel glass-panel">
      <h2>System Diagnostics</h2>
      <div className="debugList">
        <div className="debugItem">
          <dt>Camera</dt>
          <dd className={getStatusClass(debugState.cameraReady)}>
            {debugState.cameraReady ? "ONLINE" : "WAITING"}
          </dd>
        </div>
        <div className="debugItem">
          <dt>Landmarker</dt>
          <dd className={getStatusClass(debugState.landmarkerReady)}>
            {debugState.landmarkerReady ? "ACTIVE" : "LOADING"}
          </dd>
        </div>
        <div className="debugItem">
          <dt>Error</dt>
          <dd className={getStatusClass(false, !!debugState.cameraError)}>
            {debugState.cameraError ?? "NONE"}
          </dd>
        </div>
        <div className="debugItem">
          <dt>Hand Tracker</dt>
          <dd className={getStatusClass(debugState.handDetected)}>
            {debugState.handDetected ? "DETECTED" : "SEARCHING"}
          </dd>
        </div>
        <div className="debugItem">
          <dt>Raw Input</dt>
          <dd>{debugState.rawGesture}</dd>
        </div>
        <div className="debugItem">
          <dt>Classified</dt>
          <dd>{debugState.classifiedGesture}</dd>
        </div>
        <div className="debugItem">
          <dt>FSM State</dt>
          <dd>{debugState.machineState}</dd>
        </div>
        <div className="debugItem">
          <dt>Pinch Dist</dt>
          <dd>{formatNumber(debugState.pinchDistance)}</dd>
        </div>
        <div className="debugItem">
          <dt>Palm Pos</dt>
          <dd>
            {debugState.palmCenter
              ? `${formatNumber(debugState.palmCenter.x, 2)}, ${formatNumber(debugState.palmCenter.y, 2)}`
              : "--"}
          </dd>
        </div>
        <div className="debugItem">
          <dt>Palm Span X</dt>
          <dd>{formatNumber(debugState.palmSpanX, 2)}</dd>
        </div>
        <div className="debugItem">
          <dt>Velocity</dt>
          <dd>{formatNumber(debugState.velocityX, 2)} / {formatNumber(debugState.velocityY, 2)}</dd>
        </div>
        <div className="debugItem">
          <dt>Cooldowns</dt>
          <dd>
            R:{Math.round(debugState.cooldowns.rotateMs)} 
            {" "}M:{Math.round(debugState.cooldowns.lateralMs)} 
            {" "}D:{Math.round(debugState.cooldowns.dropMs)}
          </dd>
        </div>
      </div>
    </section>
  );
}
