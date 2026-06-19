import { useEffect, useRef } from 'react';


interface UseTimerOptions {
  onTick: () => void;
  autoStart?: boolean;
}

export function useTimer({
  onTick,
  autoStart = true,
}: UseTimerOptions): void {
  const onTickRef = useRef(onTick);

  useEffect(() => {
    onTickRef.current = onTick;
  }, [onTick]);

  useEffect(() => {
    if (!autoStart) return;

    let interval: number;

    const start = () => {
      interval = window.setInterval(() => {
        onTickRef.current();
      }, 1000);
    };

    const stop = () => {
      clearInterval(interval);
    };

    start();

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stop();
      } else {
        start();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      stop();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [autoStart]);
}
