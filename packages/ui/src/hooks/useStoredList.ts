import { useCallback, useEffect, useState } from 'react';

export function useStoredList<T>(key: string, parse: (raw: string | null) => T[]) {
  const [items, setItems] = useState<T[]>([]);

  useEffect(() => {
    const read = () => {
      try {
        setItems(parse(localStorage.getItem(key)));
      } catch {
        setItems([]);
      }
    };
    read();
    const onStorage = (event: StorageEvent) => {
      if (event.key === key) read();
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [key, parse]);

  const update = useCallback(
    (change: (previous: T[]) => T[]) => {
      setItems((previous) => {
        const next = change(previous);
        try {
          localStorage.setItem(key, JSON.stringify(next));
        } catch {
          // Storage can be full or disabled; the change still shows for this visit.
        }
        return next;
      });
    },
    [key],
  );

  return [items, update] as const;
}
