"use client";

import { useEffect, useRef } from "react";

import type { HandPoint } from "@/gesture/types";

interface WebcamPreviewProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  landmarks: HandPoint[] | null;
  className?: string;
}

export function WebcamPreview({ videoRef, landmarks, className }: WebcamPreviewProps) {
  const overlayRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const overlay = overlayRef.current;

    if (!overlay) {
      return;
    }

    const context = overlay.getContext("2d");

    if (!context) {
      return;
    }

    context.clearRect(0, 0, overlay.width, overlay.height);

    if (!landmarks) {
      return;
    }

    context.fillStyle = "#34d399";

    landmarks.forEach((landmark) => {
      context.beginPath();
      context.arc(landmark.x * overlay.width, landmark.y * overlay.height, 4, 0, Math.PI * 2);
      context.fill();
    });
  }, [landmarks]);

  return (
    <div className={className ?? "webcamCard"}>
      <div className="webcamViewport">
        <video ref={videoRef} className="webcamVideo" autoPlay muted playsInline />
        <canvas ref={overlayRef} width={320} height={240} className="webcamOverlay" />
      </div>
    </div>
  );
}
