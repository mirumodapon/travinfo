import { useCallback } from 'react';
import type { TodoGroup } from '@travinfo/core';
import { newId, parseUserTodos, userTodoCheckKey, userTodosKey } from '../local-notes.js';
import { useStoredList } from './useStoredList.js';
import { useTodoState } from './useTodoState.js';

export function useTodos(slug: string, groups: readonly TodoGroup[]) {
  const { checked, toggle } = useTodoState(slug, groups);
  const [custom, updateCustom] = useStoredList(userTodosKey(slug), parseUserTodos);

  const keys = [...groups.flatMap((group) => group.items.map((item) => item.key)), ...custom.map((item) => userTodoCheckKey(item.id))];
  const done = keys.filter((key) => checked[key]).length;

  const add = useCallback(
    (text: string) => {
      const trimmed = text.trim();
      if (trimmed) updateCustom((previous) => [...previous, { id: newId(), text: trimmed }]);
    },
    [updateCustom],
  );

  const remove = useCallback(
    (id: string) => {
      updateCustom((previous) => previous.filter((item) => item.id !== id));
      toggle(userTodoCheckKey(id), false);
    },
    [updateCustom, toggle],
  );

  return { checked, toggle, custom, add, remove, total: keys.length, done, open: keys.length - done };
}
