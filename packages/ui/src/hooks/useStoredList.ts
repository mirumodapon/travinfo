import { useCallback, useEffect, useState } from 'react';

const CHANGE_EVENT = 'travel:stored-list';

function readList<T>(key: string, parse: (raw: string | null) => T[]): T[] {
  try {
    return parse(localStorage.getItem(key));
  } catch {
    return [];
  }
}

export function useStoredList<T>(key: string, parse: (raw: string | null) => T[]) {
  const [items, setItems] = useState<T[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const read = () => setItems(readList(key, parse));
    read();
    setLoaded(true);
    const onStorage = (event: StorageEvent) => {
      if (event.key === key) read();
    };
    const onChange = (event: Event) => {
      if ((event as CustomEvent<string>).detail === key) read();
    };
    window.addEventListener('storage', onStorage);
    window.addEventListener(CHANGE_EVENT, onChange);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener(CHANGE_EVENT, onChange);
    };
  }, [key, parse]);

  const update = useCallback(
    (change: (previous: T[]) => T[]) => {
      const next = change(readList(key, parse));
      setItems(next);
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {
        // Storage can be full or disabled; the change still shows for this visit.
        return;
      }
      window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: key }));
    },
    [key, parse],
  );

  return [items, update, loaded] as const;
}
