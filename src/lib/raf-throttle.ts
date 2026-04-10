type RafThrottled<TArgs extends unknown[]> = ((...args: TArgs) => void) & { cancel: () => void };

export function rafThrottle<TArgs extends unknown[]>(
  callback: (...args: TArgs) => void,
): RafThrottled<TArgs> {
  let frameId = 0;
  let queuedArgs: TArgs | null = null;

  const throttled = ((...args: TArgs) => {
    queuedArgs = args;

    if (frameId !== 0) {
      return;
    }

    frameId = window.requestAnimationFrame(() => {
      frameId = 0;

      if (!queuedArgs) {
        return;
      }

      callback(...queuedArgs);
      queuedArgs = null;
    });
  }) as RafThrottled<TArgs>;

  throttled.cancel = () => {
    if (frameId !== 0) {
      window.cancelAnimationFrame(frameId);
      frameId = 0;
    }

    queuedArgs = null;
  };

  return throttled;
}
