import { useCallback, useEffect, useMemo, useState } from 'react';
import { Block, NavTitle, Navbar, Page } from 'framework7-react';
import type { Router } from 'framework7/types';
import { addDays, diffDays, resolveNow, zonedNow } from '@travinfo/core';
import { DayPicker } from '../components/DayPicker.js';
import { BackButton } from '../components/BackButton.js';
import { SettingsLink } from '../components/SettingsLink.js';
import { StopCards } from '../components/StopCards.js';
import { formatDayDate } from '../format.js';
import { useNow } from '../hooks/useNow.js';
import { useTripPage } from '../hooks/useTripPage.js';
import { readTripState, restoredDay, updateTripState } from '../trip-state.js';
import { BookletPlaces, useSite, useTrip } from '../site.js';

import { NotFoundPage } from './NotFoundPage.js';
import { useT } from '../i18n/I18nProvider.js';

export function ItineraryPage({ f7route, f7router }: { f7route: Router.Route; f7router?: Router.Router }) {
  const found = useTrip(f7route.params['slug']);
  if (!found) return <NotFoundPage />;
  const { trip, detail } = found;
  return (
    <BookletPlaces detail={detail}>
      <Itinerary trip={trip} detail={detail} router={f7router} />
    </BookletPlaces>
  );
}

type ItineraryProps = NonNullable<ReturnType<typeof useTrip>> & { readonly router: Router.Router | undefined };

function Itinerary({ trip, detail, router }: ItineraryProps) {
  const { paths } = useSite();
  const t = useT();
  const anchorRef = useTripPage(trip.slug, 'itinerary', router, paths);
  const now = useNow();
  const state = useMemo(() => resolveNow(trip, detail.days, now), [trip, detail.days, now]);
  const total = diffDays(trip.endDate, trip.startDate) + 1;
  const today = state.kind === 'during' ? state.dayNumber : undefined;
  const [chosen, setChosen] = useState<number>();
  const selected = chosen ?? today ?? 1;

  useEffect(() => {
    const day = restoredDay(readTripState(trip.slug), zonedNow(new Date(), trip.timezone).date, total);
    if (day !== undefined) setChosen(day);
  }, [trip.slug, trip.timezone, total]);

  const choose = useCallback(
    (day: number) => {
      setChosen(day);
      updateTripState(trip.slug, { day, dayDate: zonedNow(new Date(), trip.timezone).date });
    },
    [trip.slug, trip.timezone],
  );

  const day = detail.days.find((candidate) => candidate.number === selected);
  const showMarker = state.kind === 'during' && state.dayNumber === selected;
  const nowLabel = now.toLocaleTimeString(t.intl, { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: trip.timezone });

  const count = day?.stops.length ?? 0;

  return (
    <Page name="itinerary">
      <Navbar>
        <BackButton href={paths.trip(trip.slug)} label={t.booklet.trip} />
        <NavTitle>{t.trip.itinerary}</NavTitle>
        <SettingsLink href={paths.tripSettings(trip.slug)} />
      </Navbar>
      <Block className="itinerary">
        <div ref={anchorRef} hidden />
        <DayPicker total={total} selected={selected} startDate={trip.startDate} today={today} onSelect={choose} />
        <section className="day" aria-label={t.date.dayNumber(selected)}>
          <h2 className="day__title">
            <span>{formatDayDate(addDays(trip.startDate, selected - 1), t)}</span>
            {day?.title && <span>{day.title}</span>}
          </h2>
          {count > 0 && <p className="day__count">{t.stop.count(count)}</p>}
          <StopCards
            day={day}
            marker={showMarker && state.kind === 'during' ? state.marker : undefined}
            nowLabel={nowLabel}
            done={state.kind === 'after'}
            placeHref={(place) => paths.tripPlace(trip.slug, place)}
            memos={detail.memos}
            memoHref={(memo) => paths.tripMemo(trip.slug, memo)}
          />
          {day?.html && <div className="prose day__notes" dangerouslySetInnerHTML={{ __html: day.html }} />}
        </section>
      </Block>
    </Page>
  );
}
