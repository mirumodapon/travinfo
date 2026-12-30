import { AccordionContent, Block, f7, List, ListItem, NavTitle, Navbar, Page } from 'framework7-react';
import { useEffect } from 'react';
import type { Trip, TripDetail } from '@travel/core';
import type { Router } from 'framework7/types';
import { BackToList } from '../components/BackToList.js';
import { SettingsLink } from '../components/SettingsLink.js';
import { travelTabbar } from '../components/TravelTabbar.js';
import { useTripPage } from '../hooks/useTripPage.js';
import { useSite, useTrip } from '../site.js';
import { readTripState, updateTripState } from '../trip-state.js';
import { NotFoundPage } from './NotFoundPage.js';

export function MemosPage({ f7route, f7router }: { f7route: Router.Route; f7router?: Router.Router }) {
  const found = useTrip(f7route.params['slug']);
  if (!found) return <NotFoundPage />;
  return <Memos trip={found.trip} detail={found.detail} router={f7router} />;
}

function Memos({ trip, detail, router }: { trip: Trip; detail: TripDetail; router: Router.Router | undefined }) {
  const { paths } = useSite();
  const anchorRef = useTripPage(trip.slug, 'memos', router, paths);

  useEffect(() => {
    const memo = readTripState(trip.slug).memo;
    const item = memo ? anchorRef.current?.closest('.page-content')?.querySelector(`[data-memo="${CSS.escape(memo)}"]`) : null;
    if (item && f7) f7.accordion.open(item as HTMLElement);
  }, [trip.slug, anchorRef]);

  return (
    <Page name="memos">
      <Navbar>
        <BackToList />
        <NavTitle>{trip.title}</NavTitle>
        <SettingsLink href={paths.tripSettings(trip.slug)} />
      </Navbar>
      {travelTabbar(paths, trip.slug, 'memos')}
      <Block className="section-heading">
        <div ref={anchorRef} hidden />
        <h1>備忘錄</h1>
      </Block>
      {detail.memos.length > 0 ? (
        <List strong inset accordionList className="memo-list">
          {detail.memos.map((memo) => (
            <ListItem
              key={memo.slug}
              accordionItem
              title={memo.title}
              data-memo={memo.slug}
              onAccordionOpen={() => updateTripState(trip.slug, { memo: memo.slug })}
              onAccordionClose={() => {
                if (readTripState(trip.slug).memo === memo.slug) updateTripState(trip.slug, { memo: null });
              }}
            >
              <AccordionContent>
                <div className="prose memo-body" dangerouslySetInnerHTML={{ __html: memo.html }} />
              </AccordionContent>
            </ListItem>
          ))}
        </List>
      ) : (
        <Block className="empty-state">
          <p>還沒有備忘錄。在 travels/{trip.slug}/memos/ 新增 .md 檔，重新建置後就會出現在這裡。</p>
        </Block>
      )}
    </Page>
  );
}
