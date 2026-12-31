export function slugifyHeading(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, '')
    .replace(/\s+/g, '-');
}

export function uniqueSlugs(texts: readonly string[]): string[] {
  const used = new Map<string, number>();
  return texts.map((text) => {
    const base = slugifyHeading(text) || 'section';
    const count = used.get(base) ?? 0;
    used.set(base, count + 1);
    return count === 0 ? base : `${base}-${count}`;
  });
}

export interface MemoRef {
  readonly slug: string;
  readonly anchor?: string;
}

export function parseMemoRef(ref: string): MemoRef {
  const hash = ref.indexOf('#');
  if (hash === -1) return { slug: ref };
  const anchor = slugifyHeading(ref.slice(hash + 1));
  return { slug: ref.slice(0, hash).trim(), ...(anchor ? { anchor } : {}) };
}
