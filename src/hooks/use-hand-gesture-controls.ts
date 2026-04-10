"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { GestureController } from "@/gesture/gesture-controller";
import { createHandLandmarkerService } from "@/gesture/hand-landmarker";
import type { GestureCommand, GestureDebugState, HandFrame } from "@/gesture/types";
import { useAnimationFrame } from "@/hooks/use-animation-frame";
import { rafThrottle } from "@/lib/raf-throttle";

const INITIAL_DEBUG_STATE: GestureDebugState = {
  cameraReady: false,
  landmarkerReady: false,
  cameraError: null,
  handDetected: false,
  pinchDistance: null,
  palmCenter: null,
  palmSpanX: null,
  velocityX: 0,
  velocityY: 0,
  rawGesture: "idle",
  classifiedGesture: "idle",
  machineState: "idle",
  emittedAt: null,
  cooldowns: {
    rotateMs: 0,
    lateralMs: 0,
    dropMs: 0,
  },
};

export interface UseHandGestureControlsResult {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  latestFrame: HandFrame | null;
  latestCommand: GestureCommand;
  debugState: GestureDebugState;
}

export function useHandGestureControls(): UseHandGestureControlsResult {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const serviceRef = useRef(createHandLandmarkerService());
  const controllerRef = useRef(new GestureController());
  const lastVideoTimeRef = useRef(-1);
  const [debugState, setDebugState] = useState(INITIAL_DEBUG_STATE);
  const [latestFrame, setLatestFrame] = useState<HandFrame | null>(null);
  const [latestCommand, setLatestCommand] = useState<GestureCommand>("idle");
  const [detectorReady, setDetectorReady] = useState(false);

  const publishState = useMemo(
    () =>
      rafThrottle(
        (nextState: GestureDebugState, frame: HandFrame | null, command: GestureCommand) => {
          setDebugState(nextState);
          setLatestFrame(frame);
          setLatestCommand(command);
        },
      ),
    [],
  );

  useEffect(() => {
    let isMounted = true;

    const start = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: {
            width: { ideal: 640 },
            height: { ideal: 480 },
            facingMode: "user",
          },
        });

        if (!isMounted) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        streamRef.current = stream;

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }

        if (!isMounted) {
          return;
        }

        setDebugState((currentState) => ({
          ...currentState,
          cameraReady: true,
          cameraError: null,
        }));

        await serviceRef.current.init();

        if (!isMounted) {
          return;
        }

        setDebugState((currentState) => ({
          ...currentState,
          landmarkerReady: true,
        }));
        setDetectorReady(true);
      } catch (error) {
        if (!isMounted) {
          return;
        }

        setDebugState((currentState) => ({
          ...currentState,
          cameraError: error instanceof Error ? error.message : "Unable to access camera",
        }));
      }
    };

    start();

    return () => {
      isMounted = false;
      publishState.cancel();
      serviceRef.current.dispose();
      controllerRef.current.reset();
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    };
  }, [publishState]);

  useAnimationFrame(
    (timestamp) => {
      const video = videoRef.current;

      if (!detectorReady || !video || video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) {
        return;
      }

      if (video.currentTime === lastVideoTimeRef.current) {
        return;
      }

      lastVideoTimeRef.current = video.currentTime;
      const frame = serviceRef.current.detect(video, timestamp);
      const output = controllerRef.current.update(frame, timestamp);
      publishState(
        {
          ...output.debug,
          cameraReady: true,
          landmarkerReady: true,
          cameraError: null,
        },
        frame,
        output.command,
      );
    },
    detectorReady,
  );

  return {
    videoRef,
    latestFrame,
    latestCommand,
    debugState,
  };
}
