import { useCallback, useEffect, useState } from 'react';
import type { TodoGroup } from '@travinfo/core';

type Checked = Readonly<Record<string, boolean>>;

const storageKey = (slug: string) => `travel:${slug}:todos`;

function defaults(groups: readonly TodoGroup[]): Checked {
  return Object.fromEntries(groups.flatMap((group) => group.items.map((item) => [item.key, item.done])));
}

export function useTodoState(slug: string, groups: readonly TodoGroup[]) {
  const [checked, setChecked] = useState<Checked>(() => defaults(groups));

  useEffect(() => {
    const stored = readStored(slug);
    if (stored) setChecked({ ...defaults(groups), ...stored });
  }, [slug, groups]);

  const toggle = useCallback(
    (key: string, value: boolean) => {
      setChecked((previous) => {
        const next = { ...previous, [key]: value };
        try {
          localStorage.setItem(storageKey(slug), JSON.stringify(next));
        } catch {
          // Storage can be full or disabled; the check still applies for this visit.
        }
        return next;
      });
    },
    [slug],
  );

  return { checked, toggle };
}

function readStored(slug: string): Checked | undefined {
  try {
    const raw = localStorage.getItem(storageKey(slug));
    const parsed: unknown = raw ? JSON.parse(raw) : undefined;
    return parsed && typeof parsed === 'object' ? (parsed as Checked) : undefined;
  } catch {
    return undefined;
  }
}
