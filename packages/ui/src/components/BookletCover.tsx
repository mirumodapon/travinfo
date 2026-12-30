import type { Booklet } from '@travel/core';
import type { BannerImage } from '../banner.js';

export interface BookletCoverProps {
  readonly booklet: Booklet;
  readonly banner?: BannerImage | undefined;
  readonly shape: 'book' | 'wide';
  readonly days: number;
  readonly today?: number | undefined;
  readonly done?: boolean;
  readonly sizes: string;
  readonly eager?: boolean;
}

const MAX_DOTS = 10;

export function BookletCover({ booklet, banner, shape, days, today, done = false, sizes, eager = false }: BookletCoverProps) {
  const className = `cover cover--${shape} cover--${booklet.type}${done ? ' cover--done' : ''}`;

  if (banner) {
    return (
      <div className={className} style={{ backgroundColor: banner.color }}>
        <img
          className="cover__image"
          src={banner.src}
          srcSet={banner.srcSet}
          sizes={sizes}
          width={banner.width}
          height={banner.height}
          alt=""
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
        />
      </div>
    );
  }

  return (
    <div className={className}>
      <RouteMotif shape={shape} days={days} today={today} done={done} />
    </div>
  );
}

function RouteMotif({ shape, days, today, done }: { shape: 'book' | 'wide'; days: number; today: number | undefined; done: boolean }) {
  const count = Math.min(Math.max(days, 1), MAX_DOTS);
  const vertical = shape === 'book';
  const [width, height] = vertical ? [60, 80] : [320, 180];
  const [from, to] = vertical ? [14, 66] : [48, 272];
  const at = (index: number) => (count === 1 ? (from + to) / 2 : from + ((to - from) * index) / (count - 1));
  const cross = vertical ? 34 : 90;
  const radius = vertical ? 3 : 6;

  const dotClass = (day: number) => {
    if (today === day) return 'cover__dot cover__dot--today';
    if (done || (today !== undefined && day < today)) return 'cover__dot cover__dot--done';
    return 'cover__dot';
  };

  return (
    <svg className="cover__motif" viewBox={`0 0 ${width} ${height}`} aria-hidden="true" focusable="false">
      {count > 1 &&
        (vertical ? (
          <line className="cover__line" x1={cross} x2={cross} y1={from} y2={to} />
        ) : (
          <line className="cover__line" x1={from} x2={to} y1={cross} y2={cross} />
        ))}
      {Array.from({ length: count }, (_, index) => {
        const day = days > MAX_DOTS ? Math.round(1 + ((days - 1) * index) / (count - 1)) : index + 1;
        const position = at(index);
        return (
          <circle
            key={index}
            className={dotClass(day)}
            cx={vertical ? cross : position}
            cy={vertical ? position : cross}
            r={today === day ? radius * 1.5 : radius}
          />
        );
      })}
    </svg>
  );
}
