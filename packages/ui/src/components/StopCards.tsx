import { Fragment } from 'react';
import { IconInfoCircle } from '@tabler/icons-react';
import { Link } from 'framework7-react';
import type { Day, NowMarker } from '@travel/core';
import { stopName } from '../format.js';
import { useSite } from '../site.js';
import { StopKindIcon, stopKindLabel } from './StopKindIcon.js';

export interface StopCardsProps {
  readonly day: Day | undefined;
  readonly marker?: NowMarker | undefined;
  readonly nowLabel?: string | undefined;
  readonly done?: boolean;
  readonly placeHref?: ((id: string) => string) | undefined;
}

export function StopCards({ day, marker, nowLabel, done = false, placeHref }: StopCardsProps) {
  const { placeIndex } = useSite();
  const stops = day?.stops ?? [];

  if (stops.length === 0) {
    return <p className="stops-empty">這天還沒有安排。</p>;
  }

  const nowRow = (
    <li key="now" className="stop-link stop-link--now" aria-label={`現在 ${nowLabel ?? ''}`.trim()}>
      <span className="stop-link__dot" aria-hidden />
      <span>現在{nowLabel ? ` ${nowLabel}` : ''}</span>
    </li>
  );

  return (
    <ol className={done ? 'stops stops--done' : 'stops'}>
      {marker?.afterIndex === -1 && nowRow}
      {stops.map((stop, index) => {
        const name = stopName(stop, placeIndex);
        const chip = stopKindLabel(stop.kind);
        const isLast = index === stops.length - 1;
        const place = stop.place === undefined ? undefined : placeIndex.get(stop.place);
        const external = place?.link;
        const href = external ?? (place && place.html !== '' && placeHref ? placeHref(place.id) : undefined);
        return (
          <Fragment key={`${stop.time}-${index}`}>
            <li className={href ? 'stop-card stop-card--place' : 'stop-card'}>
              <time className="stop-card__time">{stop.time}</time>
              <span className="stop-card__icon">
                <StopKindIcon kind={stop.kind} />
              </span>
              <div className="stop-card__body">
                <h3 className="stop-card__title">
                  {external ? (
                    <a href={external} target="_blank" rel="noopener" className="external">
                      {name}
                    </a>
                  ) : href ? (
                    <Link href={href}>{name}</Link>
                  ) : (
                    name
                  )}
                </h3>
                {(chip || stop.end) && (
                  <p className="stop-card__meta">
                    {chip && <span className="chip">{chip}</span>}
                    {stop.end && <span>到 {stop.end}</span>}
                  </p>
                )}
                {stop.note && <p className="stop-card__note">{stop.note}</p>}
              </div>
              {external ? (
                <a href={external} target="_blank" rel="noopener" className="external stop-card__info" aria-label={`${name}的介紹連結`}>
                  <IconInfoCircle size={22} stroke={1.75} aria-hidden />
                </a>
              ) : (
                href && (
                  <Link href={href} className="stop-card__info" aria-label={`${name}的景點介紹`}>
                    <IconInfoCircle size={22} stroke={1.75} aria-hidden />
                  </Link>
                )
              )}
            </li>
            {!isLast && stop.move && (
              <li className="stop-link">
                <span className="stop-link__line" aria-hidden />
                <span>{stop.move}</span>
              </li>
            )}
            {marker?.afterIndex === index && nowRow}
          </Fragment>
        );
      })}
    </ol>
  );
}
