import { useEffect, useState } from 'react';
import { useSite } from '../site.js';

const MINUTE_MS = 60_000;

export function useNow(): Date {
  const { builtAt } = useSite();
  const [now, setNow] = useState(() => new Date(builtAt));

  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const timer = setInterval(tick, MINUTE_MS);
    const onVisible = () => {
      if (document.visibilityState === 'visible') tick();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);

  return now;
}
