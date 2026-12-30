import { useMemo, useState } from 'react';
import { Block, Button, Link, List, ListItem, Navbar, Page, Searchbar, Segmented } from 'framework7-react';
import { diffDays, filterBooklets, resolveNow, sortBooklets, tripStatus, type Booklet, type BookletTab, type Trip } from '@travel/core';
import { bannerKey } from '../banner.js';
import { BookletCover } from '../components/BookletCover.js';
import { DayStrip } from '../components/DayStrip.js';
import { describeStatus, destinationNames, formatDateRange, stopWhen } from '../format.js';
import { useNow } from '../hooks/useNow.js';
import { useSite } from '../site.js';
import { SettingsLink } from '../components/SettingsLink.js';

const TABS: readonly { readonly tab: BookletTab; readonly label: string }[] = [
  { tab: 'all', label: '全部' },
  { tab: 'trip', label: '旅程' },
  { tab: 'plan', label: '規劃' },
];

const EMPTY_TAB: Record<BookletTab, string> = {
  all: '還沒有小書。在 travels/ 或 booklets/ 新增資料夾，重新建置後就會出現在這裡。',
  trip: '還沒有旅程。在 travels/ 新增資料夾，重新建置後就會出現在這裡。',
  plan: '還沒有行程規劃。在 booklets/ 新增資料夾，重新建置後就會出現在這裡。',
};

export function HomePage() {
  const { config, booklets, placeIndex, paths } = useSite();
  const now = useNow();
  const [tab, setTab] = useState<BookletTab>('all');
  const [text, setText] = useState('');

  const sorted = useMemo(() => sortBooklets(booklets, now), [booklets, now]);
  const visible = filterBooklets(sorted, { tab, text }, placeIndex);
  const featured =
    tab !== 'plan' && text.trim() === ''
      ? sorted.find((booklet): booklet is Trip => booklet.type === 'trip' && tripStatus(booklet, now).kind !== 'past')
      : undefined;
  const listed = featured ? visible.filter((booklet) => booklet.slug !== featured.slug || booklet.type !== 'trip') : visible;
  const currentYear = now.getFullYear();

  return (
    <Page name="home">
      <Navbar large title={config.title}>
        <SettingsLink href={paths.settings} />
      </Navbar>

      <Block className="home-controls">
        <Segmented strong tag="div" {...{ role: 'tablist', 'aria-label': '小書類型' }}>
          {TABS.map((item) => (
            <Button
              key={item.tab}
              type="button"
              active={tab === item.tab}
              {...{ role: 'tab', 'aria-selected': tab === item.tab }}
              onClick={() => setTab(item.tab)}
            >
              {item.label}
            </Button>
          ))}
        </Segmented>
        <Searchbar
          inline
          customSearch
          disableButton={false}
          placeholder="搜尋標題、地點、標籤"
          onSearchbarSearch={(_, query) => setText(String(query ?? ''))}
          onSearchbarClear={() => setText('')}
        />
      </Block>

      {featured && <FeaturedTrip trip={featured} now={now} currentYear={currentYear} />}

      {listed.length > 0 ? (
        <List mediaList className="booklet-list">
          {listed.map((booklet) => (
            <BookletItem key={`${booklet.type}/${booklet.slug}`} booklet={booklet} now={now} currentYear={currentYear} />
          ))}
        </List>
      ) : (
        !featured && (
          <Block className="empty-state">
            <p>{text.trim() ? `沒有符合「${text.trim()}」的小書，試試地名或標籤。` : EMPTY_TAB[tab]}</p>
          </Block>
        )
      )}
    </Page>
  );
}

function FeaturedTrip({ trip, now, currentYear }: { trip: Trip; now: Date; currentYear: number }) {
  const { details, banners, placeIndex, paths } = useSite();
  const state = resolveNow(trip, details.trips[trip.slug]?.days ?? [], now);
  const days = tripDays(trip);
  const today = state.kind === 'during' ? state.dayNumber : undefined;
  const where = destinationNames(trip, placeIndex);

  let status = describeStatus(tripStatus(trip, now));
  let sentence: string | undefined;
  if (state.kind === 'during') {
    status = `旅程中，第 ${state.dayNumber} 天`;
    const next = state.next;
    sentence = next
      ? `下一站 ${placeIndex.get(next.stop.place)?.name ?? next.stop.place}，${stopWhen(next, state.dayNumber)}`
      : '今天的行程都走完了';
  }

  return (
    <Block className="featured-block">
      <Link href={paths.trip(trip.slug)} noLinkClass className={`featured featured--${state.kind}`}>
        <BookletCover
          booklet={trip}
          banner={banners[bannerKey(trip)]}
          shape="wide"
          days={days}
          today={today}
          sizes="(min-width: 640px) 600px, 100vw"
          eager
        />
        <DayStrip days={days} today={today} />
        <p className="featured__status">{status}</p>
        <h2 className="featured__title">{trip.title}</h2>
        {sentence && <p className="featured__next">{sentence}</p>}
        <p className="featured__meta">
          <span>{formatDateRange(trip.startDate, trip.endDate, currentYear)}</span>
          {where && <span>{where}</span>}
        </p>
      </Link>
    </Block>
  );
}

function BookletItem({ booklet, now, currentYear }: { booklet: Booklet; now: Date; currentYear: number }) {
  const { placeIndex, paths, banners } = useSite();
  const where = destinationNames(booklet, placeIndex);
  const link = booklet.type === 'trip' ? paths.trip(booklet.slug) : paths.plan(booklet.slug);
  const status = booklet.type === 'trip' ? tripStatus(booklet, now) : undefined;
  const after = booklet.type === 'trip' ? describeStatus(tripStatus(booklet, now)) : `${booklet.days} 天`;
  const today = booklet.type === 'trip' ? todayNumber(booklet, now) : undefined;

  return (
    <ListItem className={`booklet booklet--${booklet.type}`} link={link} title={booklet.title} after={after}>
      <div slot="media">
        <BookletCover
          booklet={booklet}
          banner={banners[bannerKey(booklet)]}
          shape="book"
          days={booklet.type === 'trip' ? tripDays(booklet) : booklet.days}
          today={today}
          done={status?.kind === 'past'}
          sizes="60px"
        />
      </div>
      <div slot="subtitle" className="booklet__meta">
        {booklet.type === 'trip' && (
          <span className="booklet__when">{formatDateRange(booklet.startDate, booklet.endDate, currentYear)}</span>
        )}
        {where && <span className="booklet__where">{where}</span>}
      </div>
      {booklet.tags.length > 0 && (
        <div slot="text" className="booklet__tags">
          {booklet.tags.map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </div>
      )}
    </ListItem>
  );
}

function tripDays(trip: Trip): number {
  return diffDays(trip.endDate, trip.startDate) + 1;
}

function todayNumber(trip: Trip, now: Date): number | undefined {
  const state = resolveNow(trip, [], now);
  return state.kind === 'during' ? state.dayNumber : undefined;
}
