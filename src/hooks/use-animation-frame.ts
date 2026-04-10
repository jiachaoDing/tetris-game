import { useEffect, useRef } from "react";

export function useAnimationFrame(
  callback: (timestamp: number) => void,
  enabled = true,
): void {
  const callbackRef = useRef(callback);

  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  useEffect(() => {
    if (!enabled) {
      return undefined;
    }

    let frameId = 0;

    const loop = (timestamp: number) => {
      callbackRef.current(timestamp);
      frameId = window.requestAnimationFrame(loop);
    };

    frameId = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(frameId);
    };
  }, [enabled]);
}
