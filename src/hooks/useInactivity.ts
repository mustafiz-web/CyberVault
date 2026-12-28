import { useEffect, useRef, useState } from 'react';

export function useInactivity(timeoutSec: number, enabled: boolean, onTimeout: () => void): number {
  const [secondsLeft, setSecondsLeft] = useState(timeoutSec);
  const leftRef = useRef(timeoutSec);

  useEffect(() => {
    leftRef.current = timeoutSec;
    setSecondsLeft(timeoutSec);
  }, [timeoutSec]);

  useEffect(() => {
    if (!enabled) return;

    const reset = () => {
      leftRef.current = timeoutSec;
      setSecondsLeft(timeoutSec);
    };

    const events = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart'] as const;
    events.forEach((evt) => document.addEventListener(evt, reset, { passive: true }));

    const timer = window.setInterval(() => {
      leftRef.current -= 1;
      setSecondsLeft(leftRef.current);
      if (leftRef.current <= 0) {
        onTimeout();
      }
    }, 1000);

    return () => {
      window.clearInterval(timer);
      events.forEach((evt) => document.removeEventListener(evt, reset));
    };
  }, [timeoutSec, enabled, onTimeout]);

  return secondsLeft;
}
