import { useMemo, useState } from 'react';
import { Block, NavTitle, Navbar, Page } from 'framework7-react';
import type { Router } from 'framework7/types';
import { addDays, diffDays, resolveNow } from '@travel/core';
import { BackToList } from '../components/BackToList.js';
import { SettingsLink } from '../components/SettingsLink.js';
import { DayPicker } from '../components/DayPicker.js';
import { NowHeadline } from '../components/NowHeadline.js';
import { Route } from '../components/Route.js';
import { travelTabbar } from '../components/TravelTabbar.js';
import { formatDayDate } from '../format.js';
import { useNow } from '../hooks/useNow.js';
import { useSite, useTrip } from '../site.js';

import { NotFoundPage } from './NotFoundPage.js';

export function TravelPage({ f7route }: { f7route: Router.Route }) {
  const found = useTrip(f7route.params['slug']);
  if (!found) return <NotFoundPage />;
  const { trip, detail } = found;
  return <TravelItinerary trip={trip} detail={detail} />;
}

function TravelItinerary({ trip, detail }: NonNullable<ReturnType<typeof useTrip>>) {
  const { paths } = useSite();
  const now = useNow();
  const state = useMemo(() => resolveNow(trip, detail.days, now), [trip, detail.days, now]);
  const total = diffDays(trip.endDate, trip.startDate) + 1;
  const today = state.kind === 'during' ? state.dayNumber : undefined;
  const [chosen, setChosen] = useState<number>();
  const selected = chosen ?? today ?? 1;

  const day = detail.days.find((candidate) => candidate.number === selected);
  const showMarker = state.kind === 'during' && state.dayNumber === selected;
  const nowLabel = now.toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: trip.timezone });

  return (
    <Page name="travel">
      <Navbar>
        <BackToList />
        <NavTitle>{trip.title}</NavTitle>
        <SettingsLink href={paths.tripSettings(trip.slug)} />
      </Navbar>
      {travelTabbar(paths, trip.slug, 'itinerary')}
      <Block className="itinerary">
        <NowHeadline state={state} />
        <DayPicker total={total} selected={selected} startDate={trip.startDate} today={today} onSelect={setChosen} />
        <section className="day" aria-label={`第 ${selected} 天`}>
          <h2 className="day__title">
            <span>{formatDayDate(addDays(trip.startDate, selected - 1))}</span>
            {day?.title && <span>{day.title}</span>}
          </h2>
          <Route
            day={day}
            marker={showMarker && state.kind === 'during' ? state.marker : undefined}
            nowLabel={nowLabel}
            done={state.kind === 'after'}
          />
          {day?.html && <div className="prose" dangerouslySetInnerHTML={{ __html: day.html }} />}
        </section>
      </Block>
    </Page>
  );
}
