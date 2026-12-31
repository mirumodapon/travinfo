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
  const anchorRef = useTripPage(trip.slug, 'home', router, paths);
  const now = useNow();
  const state = useMemo(() => resolveNow(trip, detail.days, now), [trip, detail.days, now]);
  const { open, total: todoTotal } = useTodos(trip.slug, detail.todos);
  const [mine] = useStoredList(userMemosKey(trip.slug), parseUserMemos);
  const days = diffDays(trip.endDate, trip.startDate) + 1;
  const places = visitedPlaces(detail.days, (id) => placeIndex.get(id) !== undefined).length;
  const memoCount = detail.memos.length + mine.length;
  const where = destinationNames(trip, placeIndex);

  const tiles: readonly { href: string; label: string; detail: string; Icon: TablerIcon }[] = [
    { href: paths.tripItinerary(trip.slug), label: '行程', detail: `${days} 天，${stopCount(detail.days)} 個點`, Icon: IconCalendarEvent },
    { href: paths.tripPlaces(trip.slug), label: '景點', detail: places === 0 ? '還沒有地點' : `${places} 個地點`, Icon: IconMapPins },
    { href: paths.tripMemos(trip.slug), label: '備忘錄', detail: memoCount === 0 ? '還沒有備忘錄' : `${memoCount} 則`, Icon: IconNotes },
    { href: paths.tripTodos(trip.slug), label: '待辦', detail: todoTotal === 0 ? '還沒有待辦' : open > 0 ? `${open} 項未完成` : '都完成了', Icon: IconChecklist },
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
        <nav className="trip-tiles" aria-label="旅程功能">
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
  if (state.kind === 'after') {
    return (
      <div className="trip-summary__head">
        <p className="trip-summary__big">旅程已結束</p>
      </div>
    );
  }
  if (state.kind === 'before') {
    return (
      <div className="trip-summary__head">
        <p className="trip-summary__label">距離出發</p>
        <p className="trip-summary__big">{state.daysUntilStart === 1 ? '明天出發' : `${state.daysUntilStart} 天`}</p>
      </div>
    );
  }
  return (
    <div className="trip-summary__head" aria-live="polite">
      <p className="trip-summary__label">第 {state.dayNumber} 天</p>
      {state.next ? (
        <p className="trip-summary__next">
          下一站 {stopName(state.next.stop, placeIndex)}
          <time>{stopWhen(state.next, state.dayNumber)}</time>
        </p>
      ) : (
        <p className="trip-summary__next">今天的行程都走完了</p>
      )}
      {state.current && <p className="trip-summary__label">現在在 {stopName(state.current.stop, placeIndex)}</p>}
    </div>
  );
}

function Preview({ trip, detail, state, href }: { trip: Trip; detail: TripDetail; state: NowState; href: string }) {
  const placeIndex = usePlaces();
  const anchor: StopRef | undefined = state.kind === 'during' ? (state.current ?? state.next) : state.kind === 'before' ? state.next : undefined;
  if (!anchor) return null;
  const stops = detail.days.find((day) => day.number === anchor.dayNumber)?.stops ?? [];
  const shown = stops.slice(anchor.index, anchor.index + PREVIEW_STOPS);
  const rest = stops.length - anchor.index - shown.length;

  return (
    <Link href={href} noLinkClass className="trip-preview">
      <p className="trip-preview__day">
        第 {anchor.dayNumber} 天，{formatDayDate(addDays(trip.startDate, anchor.dayNumber - 1))}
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
      {rest > 0 && <p className="trip-preview__more">還有 {rest} 項</p>}
    </Link>
  );
}
