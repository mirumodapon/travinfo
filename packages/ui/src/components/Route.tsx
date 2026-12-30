import { Fragment, type CSSProperties } from 'react';
import type { Day, NowMarker } from '@travel/core';
import { useSite } from '../site.js';

export interface RouteProps {
  readonly day: Day | undefined;
  readonly marker?: NowMarker | undefined;
  readonly nowLabel?: string | undefined;
  readonly done?: boolean;
}

export function Route({ day, marker, nowLabel, done = false }: RouteProps) {
  const { placeIndex } = useSite();
  const stops = day?.stops ?? [];

  if (stops.length === 0) {
    return <p className="route-empty">這天還沒有安排。</p>;
  }

  const markerRow = (
    <li key="now" className="route__now" aria-label={`現在 ${nowLabel ?? ''}`.trim()}>
      <span className="route__now-dot" aria-hidden />
      <span className="route__now-label">現在</span>
    </li>
  );
  const lastIndex = stops.length - 1;

  return (
    <ol className={done ? 'route route--done' : 'route'}>
      {marker?.afterIndex === -1 && markerRow}
      {stops.map((stop, index) => {
        const place = placeIndex.get(stop.place);
        const inside = marker !== undefined && marker.afterIndex === index && index < lastIndex;
        return (
          <Fragment key={`${stop.time}-${index}`}>
          <li className="route__stop">
            <time className="route__time">{stop.time}</time>
            <span className="route__dot" aria-hidden />
            <div className="route__body">
              <p className="route__place">{place?.name ?? stop.place}</p>
              {stop.end && <p className="route__meta">到 {stop.end}</p>}
              {stop.note && <p className="route__note">{stop.note}</p>}
            </div>
            {inside && (
              <span
                className="route__now-inline"
                style={{ '--fraction': marker.fraction } as CSSProperties}
                aria-label={`現在 ${nowLabel ?? ''}`.trim()}
              >
                <span className="route__now-dot" aria-hidden />
                <span className="route__now-label">現在</span>
              </span>
            )}
          </li>
          {marker?.afterIndex === index && index === lastIndex && markerRow}
          </Fragment>
        );
      })}
    </ol>
  );
}
