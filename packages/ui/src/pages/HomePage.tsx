import { useMemo, useState } from 'react';
import { Block, Button, List, ListItem, Navbar, Page, Searchbar, Segmented } from 'framework7-react';
import { filterBooklets, sortBooklets, tripStatus, type Booklet, type BookletTab } from '@travinfo/core';
import { bannerKey } from '../banner.js';
import { BookletThumb } from '../components/BookletThumb.js';
import { BookletTypeIcon } from '../components/BookletTypeIcon.js';
import { describeStatus, destinationNames, formatDateRange } from '../format.js';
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

      {visible.length > 0 ? (
        <List mediaList className="booklet-list">
          {visible.map((booklet) => (
            <BookletItem key={`${booklet.type}/${booklet.slug}`} booklet={booklet} now={now} currentYear={currentYear} />
          ))}
        </List>
      ) : (
        <Block className="empty-state">
          <p>{text.trim() ? `沒有符合「${text.trim()}」的小書，試試地名或標籤。` : EMPTY_TAB[tab]}</p>
        </Block>
      )}
    </Page>
  );
}

function BookletItem({ booklet, now, currentYear }: { booklet: Booklet; now: Date; currentYear: number }) {
  const { placeIndex, paths, banners } = useSite();
  const where = destinationNames(booklet, placeIndex);
  const link = booklet.type === 'trip' ? paths.trip(booklet.slug) : paths.plan(booklet.slug);
  const status = booklet.type === 'trip' ? tripStatus(booklet, now) : undefined;
  const after = booklet.type === 'trip' ? describeStatus(tripStatus(booklet, now)) : `${booklet.days} 天`;
  const when = booklet.type === 'trip' ? formatDateRange(booklet.startDate, booklet.endDate, currentYear) : undefined;

  return (
    <ListItem
      className={`booklet${status?.kind === 'ongoing' ? ' booklet--ongoing' : ''}`}
      link={link}
      title={booklet.title}
      after={after}
    >
      <div slot="media">
        <BookletThumb booklet={booklet} banner={banners[bannerKey(booklet)]} done={status?.kind === 'past'} />
      </div>
      <div slot="subtitle" className="booklet__meta">
        <BookletTypeIcon type={booklet.type} />
        {when && <span>{when}</span>}
        {where && <span>{where}</span>}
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
