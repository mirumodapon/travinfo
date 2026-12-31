import { Fragment, useState, type ReactNode } from 'react';
import { IconInfoCircle } from '@tabler/icons-react';
import { Link } from 'framework7-react';
import type { Day, Memo, NowMarker } from '@travinfo/core';
import { stopName } from '../format.js';
import { opensList, stopInfo, type InfoEntry } from '../info.js';
import { usePlaces } from '../site.js';
import { InfoSheet } from './InfoSheet.js';
import { StopKindIcon } from './StopKindIcon.js';
import { useT } from '../i18n/I18nProvider.js';

export interface StopCardsProps {
  readonly day: Day | undefined;
  readonly marker?: NowMarker | undefined;
  readonly nowLabel?: string | undefined;
  readonly done?: boolean;
  readonly placeHref?: ((id: string) => string) | undefined;
  readonly memos?: readonly Memo[] | undefined;
  readonly memoHref?: ((slug: string) => string) | undefined;
}

interface OpenInfo {
  readonly title: string;
  readonly entries: readonly InfoEntry[];
}

export function StopCards({ day, marker, nowLabel, done = false, placeHref, memos, memoHref }: StopCardsProps) {
  const placeIndex = usePlaces();
  const t = useT();
  const [info, setInfo] = useState<OpenInfo>();
  const [infoOpened, setInfoOpened] = useState(false);
  const stops = day?.stops ?? [];

  if (stops.length === 0) {
    return <p className="stops-empty">{t.stop.empty}</p>;
  }

  const showInfo = (title: string, entries: readonly InfoEntry[]) => {
    setInfo({ title, entries });
    setInfoOpened(true);
  };

  const nowRow = (
    <li key="now" className="stop-link stop-link--now" aria-label={`${t.stop.now} ${nowLabel ?? ''}`.trim()}>
      <span className="stop-link__dot" aria-hidden />
      <span>{t.stop.now}{nowLabel ? ` ${nowLabel}` : ''}</span>
    </li>
  );

  return (
    <>
      <ol className={done ? 'stops stops--done' : 'stops'}>
        {marker?.afterIndex === -1 && nowRow}
        {stops.map((stop, index) => {
          const name = stopName(stop, placeIndex);
          const kindLabel = stop.kind ? t.stop.kinds[stop.kind] : t.stop.place;
          const isLast = index === stops.length - 1;
          const entries = stopInfo(stop, { t, places: placeIndex, placeHref, memos, memoHref });
          return (
            <Fragment key={`${stop.time}-${index}`}>
              <li className={entries.length > 0 ? 'stop-card stop-card--place' : 'stop-card'}>
                <time className="stop-card__time">{stop.time}</time>
                <span className="stop-card__icon" role="img" aria-label={kindLabel}>
                  <StopKindIcon kind={stop.kind} />
                </span>
                <div className="stop-card__body">
                  <h3 className="stop-card__title">
                    <EntryTrigger entries={entries} onShowList={() => showInfo(name, entries)}>
                      {name}
                    </EntryTrigger>
                  </h3>
                  {stop.end && <p className="stop-card__meta">{t.stop.until(stop.end)}</p>}
                  {stop.note && <p className="stop-card__note">{stop.note}</p>}
                </div>
                {entries.length > 0 && (
                  <EntryTrigger entries={entries} onShowList={() => showInfo(name, entries)} className="stop-card__info" label={t.stop.moreAbout(name)}>
                    <IconInfoCircle size={22} stroke={1.75} aria-hidden />
                  </EntryTrigger>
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
      <InfoSheet opened={infoOpened} title={info?.title ?? ''} entries={info?.entries ?? []} onClose={() => setInfoOpened(false)} />
    </>
  );
}

interface EntryTriggerProps {
  readonly entries: readonly InfoEntry[];
  readonly onShowList: () => void;
  readonly className?: string;
  readonly label?: string;
  readonly children: ReactNode;
}

function EntryTrigger({ entries, onShowList, className, label, children }: EntryTriggerProps) {
  const [only] = entries;
  if (only === undefined) return <>{children}</>;
  if (opensList(entries)) {
    return (
      <button
        type="button"
        className={className ? `${className} ${className}--button` : 'stop-card__title-button'}
        aria-label={label}
        aria-haspopup="dialog"
        onClick={onShowList}
      >
        {children}
      </button>
    );
  }
  if (only.kind === 'link') {
    return (
      <a href={only.href} target="_blank" rel="noopener" className={className ? `external ${className}` : 'external'} aria-label={label}>
        {children}
      </a>
    );
  }
  return (
    <Link href={only.href} {...(className ? { className } : {})} {...(label ? { 'aria-label': label } : {})}>
      {children}
    </Link>
  );
}
