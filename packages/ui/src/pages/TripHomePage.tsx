import { IconCalendarEvent, IconChecklist, IconMapPins, IconNotes } from '@tabler/icons-react';
import { Block, Link, NavTitle, Navbar, Page } from 'framework7-react';
import type { Router } from 'framework7/types';
import { useMemo, type ComponentType } from 'react';
import { addDays, diffDays, resolveNow, type NowState, type StopRef, type Trip, type TripDetail } from '@travinfo/core';
import { bannerKey } from '../banner.js';
import { BackToList } from '../components/BackToList.js';
import { ContentLicense } from '../components/ContentLicense.js';
import { SettingsLink } from '../components/SettingsLink.js';
import { BookletThumb } from '../components/BookletThumb.js';
import { StopKindIcon } from '../components/StopKindIcon.js';
import { destinationNames, formatDateRange, formatDayDate, stopName, stopWhen } from '../format.js';
import { useNow } from '../hooks/useNow.js';
import { useStoredList } from '../hooks/useStoredList.js';
import { useTodos } from '../hooks/useTodos.js';
import { parseUserMemos, userMemosKey } from '../local-notes.js';
import { useTripPage } from '../hooks/useTripPage.js';
import { BookletPlaces, usePlaces, useSite, useTrip } from '../site.js';
import { stopCount, visitedPlaces } from '../visits.js';
import { NotFoundPage } from './NotFoundPage.js';
import { useT } from '../i18n/I18nProvider.js';

const PREVIEW_STOPS = 3;

type TablerIcon = ComponentType<{ size?: number; stroke?: number; 'aria-hidden'?: boolean }>;

export function TripHomePage({ f7route, f7router }: { f7route: Router.Route; f7router?: Router.Router }) {
  const found = useTrip(f7route.params['slug']);
  if (!found) return <NotFoundPage />;
  return (
    <BookletPlaces detail={found.detail}>
      <TripHome trip={found.trip} detail={found.detail} router={f7router} />
    </BookletPlaces>
  );
}

function TripHome({ trip, detail, router }: { trip: Trip; detail: TripDetail; router: Router.Router | undefined }) {
  const { paths, banners } = useSite();
  const placeIndex = usePlaces();
  const t = useT();
  const anchorRef = useTripPage(trip.slug, 'home', router, paths);
  const now = useNow();
  const state = useMemo(() => resolveNow(trip, detail.days, now), [trip, detail.days, now]);
  const { open, total: todoTotal } = useTodos(trip.slug, detail.todos);
  const [mine] = useStoredList(userMemosKey(trip.slug), parseUserMemos);
  const days = diffDays(trip.endDate, trip.startDate) + 1;
  const places = visitedPlaces(detail.days, (id) => placeIndex.get(id) !== undefined).length;
  const memoCount = detail.memos.filter((memo) => !memo.refOnly).length + mine.length;
  const where = destinationNames(trip, placeIndex, t);

  const tiles: readonly { href: string; label: string; detail: string; Icon: TablerIcon }[] = [
    { href: paths.tripItinerary(trip.slug), label: t.trip.itinerary, detail: t.trip.itineraryDetail(days, stopCount(detail.days)), Icon: IconCalendarEvent },
    { href: paths.tripPlaces(trip.slug), label: t.trip.places, detail: places === 0 ? t.trip.placesNone : t.places.count(places), Icon: IconMapPins },
    { href: paths.tripMemos(trip.slug), label: t.trip.memos, detail: memoCount === 0 ? t.trip.memosNone : t.memos.count(memoCount), Icon: IconNotes },
    { href: paths.tripTodos(trip.slug), label: t.trip.todos, detail: todoTotal === 0 ? t.trip.todosNone : open > 0 ? t.trip.todosOpen(open) : t.trip.todosDone, Icon: IconChecklist },
  ];

  return (
    <Page name="trip-home">
      <Navbar>
        <BackToList />
        <NavTitle>{trip.title}</NavTitle>
        <SettingsLink href={paths.tripSettings(trip.slug)} />
      </Navbar>
      <Block className="trip-head">
        <div ref={anchorRef} hidden />
        <BookletThumb booklet={trip} banner={banners[bannerKey(trip)]} />
        <div>
          <h1 className="trip-head__title">{trip.title}</h1>
          <p className="trip-head__meta">
            {formatDateRange(trip.startDate, trip.endDate, now.getFullYear())}
            {where && `　${where}`}
          </p>
        </div>
      </Block>
      <Block className="trip-summary">
        <Summary state={state} />
        <Preview trip={trip} detail={detail} state={state} href={paths.tripItinerary(trip.slug)} />
      </Block>
      <Block>
        <nav className="trip-tiles" aria-label={t.trip.features}>
          {tiles.map(({ href, label, detail: text, Icon }) => (
            <Link key={label} href={href} noLinkClass className="trip-tile">
              <Icon size={26} stroke={1.75} aria-hidden />
              <span className="trip-tile__label">{label}</span>
              <span className="trip-tile__detail">{text}</span>
            </Link>
          ))}
        </nav>
      </Block>
      <ContentLicense license={trip.license} />
    </Page>
  );
}

function Summary({ state }: { state: NowState }) {
  const placeIndex = usePlaces();
  const t = useT();
  if (state.kind === 'after') {
    return (
      <div className="trip-summary__head">
        <p className="trip-summary__big">{t.trip.ended}</p>
      </div>
    );
  }
  if (state.kind === 'before') {
    return (
      <div className="trip-summary__head">
        <p className="trip-summary__label">{t.trip.untilDeparture}</p>
        <p className="trip-summary__big">{state.daysUntilStart === 1 ? t.status.departsTomorrow : t.date.days(state.daysUntilStart)}</p>
      </div>
    );
  }
  return (
    <div className="trip-summary__head" aria-live="polite">
      <p className="trip-summary__label">{t.date.dayNumber(state.dayNumber)}</p>
      {state.next ? (
        <p className="trip-summary__next">
          {t.trip.next(stopName(state.next.stop, placeIndex))}
          <time>{stopWhen(state.next, state.dayNumber, t)}</time>
        </p>
      ) : (
        <p className="trip-summary__next">{t.trip.allDone}</p>
      )}
      {state.current && <p className="trip-summary__label">{t.trip.nowAt(stopName(state.current.stop, placeIndex))}</p>}
    </div>
  );
}

function Preview({ trip, detail, state, href }: { trip: Trip; detail: TripDetail; state: NowState; href: string }) {
  const placeIndex = usePlaces();
  const t = useT();
  const anchor: StopRef | undefined = state.kind === 'during' ? (state.current ?? state.next) : state.kind === 'before' ? state.next : undefined;
  if (!anchor) return null;
  const stops = detail.days.find((day) => day.number === anchor.dayNumber)?.stops ?? [];
  const shown = stops.slice(anchor.index, anchor.index + PREVIEW_STOPS);
  const rest = stops.length - anchor.index - shown.length;

  return (
    <Link href={href} noLinkClass className="trip-preview">
      <p className="trip-preview__day">
        {t.trip.previewDay(anchor.dayNumber, formatDayDate(addDays(trip.startDate, anchor.dayNumber - 1), t))}
      </p>
      <ul className="trip-preview__stops">
        {shown.map((stop, index) => (
          <li key={`${stop.time}-${index}`}>
            <time>{stop.time}</time>
            <StopKindIcon kind={stop.kind} size={18} />
            <span>{stopName(stop, placeIndex)}</span>
          </li>
        ))}
      </ul>
      {rest > 0 && <p className="trip-preview__more">{t.trip.more(rest)}</p>}
    </Link>
  );
}
