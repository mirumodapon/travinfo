import { describe, expect, it } from 'vitest';
import { parseFontSlices, slicesFor } from './fonts.js';

const css = `
@font-face{font-family:icons;src:url("data:font/woff;base64,AAAA")}
@font-face{font-family:A;src:url(/assets/a-0.woff2) format("woff2");unicode-range:U+4E00-4E0F,U+3001}
@font-face{font-family:A;src:url("/assets/a-1.woff2") format("woff2");unicode-range:U+0041-005A}
@font-face{font-family:A;src:url(/assets/a-2.woff2) format("woff2");unicode-range:U+9F??}
`;

describe('font slices', () => {
  const slices = parseFontSlices(css);

  it('reads files and ranges', () => {
    expect(slices.map((slice) => slice.files)).toEqual([['/assets/a-0.woff2'], ['/assets/a-1.woff2'], ['/assets/a-2.woff2']]);
    expect(slices[2]?.ranges).toEqual([[0x9f00, 0x9fff]]);
  });

  it('keeps only the slices that cover the text', () => {
    expect(slicesFor(slices, '一、').map((slice) => slice.files[0])).toEqual(['/assets/a-0.woff2']);
    expect(slicesFor(slices, 'Hi 龜').map((slice) => slice.files[0])).toEqual(['/assets/a-1.woff2', '/assets/a-2.woff2']);
    expect(slicesFor(slices, '')).toEqual([]);
  });
});
