export interface FontSlice {
  readonly files: readonly string[];
  readonly ranges: readonly (readonly [number, number])[];
}

export function parseFontSlices(css: string): FontSlice[] {
  const slices: FontSlice[] = [];
  for (const block of css.matchAll(/@font-face\s*{([^}]*)}/g)) {
    const body = block[1] ?? '';
    const files = [...body.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)]
      .map((match) => match[1] ?? '')
      .filter((file) => file !== '' && !file.startsWith('data:'));
    if (files.length === 0) continue;
    const rangeText = /unicode-range\s*:\s*([^;]+)/.exec(body)?.[1];
    const ranges = rangeText ? rangeText.split(',').map((part) => parseRange(part.trim())) : [[0, 0x10ffff] as const];
    slices.push({ files, ranges });
  }
  return slices;
}

export function slicesFor(slices: readonly FontSlice[], text: string): FontSlice[] {
  const codePoints = new Set<number>();
  for (const char of text) codePoints.add(char.codePointAt(0) ?? 0);
  return slices.filter((slice) =>
    [...codePoints].some((point) => slice.ranges.some(([start, end]) => point >= start && point <= end)),
  );
}

function parseRange(part: string): readonly [number, number] {
  const value = part.replace(/^u\+/i, '');
  if (value.includes('?')) {
    return [parseInt(value.replace(/\?/g, '0'), 16), parseInt(value.replace(/\?/g, 'f'), 16)];
  }
  const [start = '0', end = start] = value.split('-');
  return [parseInt(start, 16), parseInt(end, 16)];
}
