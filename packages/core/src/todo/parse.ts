import type { TodoGroup, TodoItem } from '../content/schema.js';

const HEADING = /^#{1,6}\s+(.+?)\s*#*\s*$/;
const TASK = /^\s*[-*+]\s+\[([ xX])\]\s+(.+?)\s*$/;

export function parseTodos(markdown: string): TodoGroup[] {
  const groups: { title?: string; items: TodoItem[] }[] = [];
  let current: { title?: string; items: TodoItem[] } | undefined;

  for (const line of markdown.split(/\r?\n/)) {
    const heading = HEADING.exec(line);
    if (heading?.[1]) {
      current = { title: heading[1], items: [] };
      groups.push(current);
      continue;
    }
    const task = TASK.exec(line);
    if (!task?.[2]) continue;
    if (!current) {
      current = { items: [] };
      groups.push(current);
    }
    current.items.push({ key: todoKey(current.title, task[2]), text: task[2], done: task[1] !== ' ' });
  }

  return groups.filter((group) => group.items.length > 0);
}

function todoKey(groupTitle: string | undefined, text: string): string {
  return groupTitle === undefined ? text : `${groupTitle}\u0000${text}`;
}
