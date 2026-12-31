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
import { useT } from '../i18n/I18nProvider.js';

const TABS: readonly BookletTab[] = ['all', 'trip', 'plan'];

export function HomePage() {
  const { config, booklets, placeIndex, paths } = useSite();
  const t = useT();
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
        <Segmented strong tag="div" {...{ role: 'tablist', 'aria-label': t.home.tabsLabel }}>
          {TABS.map((item) => (
            <Button
              key={item}
              type="button"
              active={tab === item}
              {...{ role: 'tab', 'aria-selected': tab === item }}
              onClick={() => setTab(item)}
            >
              {t.home.tabs[item]}
            </Button>
          ))}
        </Segmented>
        <Searchbar
          inline
          customSearch
          disableButton={false}
          placeholder={t.home.searchPlaceholder}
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
          <p>{text.trim() ? t.home.noMatch(text.trim()) : t.home.empty[tab]}</p>
        </Block>
      )}
    </Page>
  );
}

function BookletItem({ booklet, now, currentYear }: { booklet: Booklet; now: Date; currentYear: number }) {
  const { placeIndex, paths, banners } = useSite();
  const t = useT();
  const where = destinationNames(booklet, placeIndex, t);
  const link = booklet.type === 'trip' ? paths.trip(booklet.slug) : paths.plan(booklet.slug);
  const status = booklet.type === 'trip' ? tripStatus(booklet, now) : undefined;
  const after = booklet.type === 'trip' ? describeStatus(tripStatus(booklet, now), t) : t.date.days(booklet.days);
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
