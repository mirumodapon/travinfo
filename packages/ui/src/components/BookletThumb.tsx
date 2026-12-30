import type { Booklet } from '@travinfo/core';
import type { BannerImage } from '../banner.js';

export function BookletThumb({ booklet, banner, done = false }: { booklet: Booklet; banner?: BannerImage | undefined; done?: boolean }) {
  const className = done ? 'thumb thumb--done' : 'thumb';
  if (banner) {
    return (
      <span className={className} style={{ backgroundColor: banner.color }}>
        <img className="thumb__image" src={banner.src} srcSet={banner.srcSet} sizes="56px" alt="" loading="lazy" decoding="async" />
      </span>
    );
  }
  return (
    <span className={`${className} thumb--text`} aria-hidden="true">
      {Array.from(booklet.title)[0]}
    </span>
  );
}
