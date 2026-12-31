import { expect, it } from 'vitest';
import { headingAnchors, renderMarkdown } from './markdown.js';

const context = { assetBase: '/travel/travels/kyoto/', fileDir: 'days' };

it('resolves relative images against the file and the asset base', () => {
  expect(renderMarkdown('![竹林](../photos/bamboo.jpg)', context)).toBe(
    '<p><img src="/travel/travels/kyoto/photos/bamboo.jpg" alt="竹林" loading="lazy"></p>',
  );
});

it('leaves absolute images alone', () => {
  expect(renderMarkdown('![x](https://example.com/a.png)', context)).toContain('src="https://example.com/a.png"');
});

it('opens external links outside the app and escapes raw html', () => {
  const html = renderMarkdown('[地圖](https://maps.example.com) <script>x</script>', context);
  expect(html).toContain('target="_blank"');
  expect(html).toContain('class="external"');
  expect(html).not.toContain('<script>');
});

it('gives headings ids that links can point to', () => {
  const source = '## 508 公車\n\n文字\n\n### 回程\n\n## 508 公車';
  expect(renderMarkdown(source, context)).toContain('<h2 id="508-公車">508 公車</h2>');
  expect(headingAnchors(source)).toEqual(['508-公車', '回程', '508-公車-1']);
});
