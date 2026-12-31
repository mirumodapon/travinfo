import { IconMapPin } from '@tabler/icons-react';
import { Block, List, ListItem, NavTitle, Navbar, Page } from 'framework7-react';
import type { Router } from 'framework7/types';
import type { Trip, TripDetail } from '@travinfo/core';
import { BackButton } from '../components/BackButton.js';
import { SettingsLink } from '../components/SettingsLink.js';
import { useTripPage } from '../hooks/useTripPage.js';
import { BookletPlaces, usePlaces, useSite, useTrip } from '../site.js';
import { visitedPlaces } from '../visits.js';
import { NotFoundPage } from './NotFoundPage.js';

export function PlacesPage({ f7route, f7router }: { f7route: Router.Route; f7router?: Router.Router }) {
  const found = useTrip(f7route.params['slug']);
  if (!found) return <NotFoundPage />;
  return (
    <BookletPlaces detail={found.detail}>
      <Places trip={found.trip} detail={found.detail} router={f7router} />
    </BookletPlaces>
  );
}

function Places({ trip, detail, router }: { trip: Trip; detail: TripDetail; router: Router.Router | undefined }) {
  const { paths } = useSite();
  const placeIndex = usePlaces();
  const anchorRef = useTripPage(trip.slug, 'places', router, paths);
  const places = visitedPlaces(detail.days, (id) => placeIndex.get(id) !== undefined);

  return (
    <Page name="places">
      <Navbar>
        <BackButton href={paths.trip(trip.slug)} label="旅程" />
        <NavTitle>景點</NavTitle>
        <SettingsLink href={paths.tripSettings(trip.slug)} />
      </Navbar>
      <Block className="section-heading">
        <div ref={anchorRef} hidden />
        <h1>景點</h1>
        {places.length > 0 && <p>{places.length} 個地點</p>}
      </Block>
      {places.length > 0 ? (
        <List strong inset className="place-list">
          {places.map(({ id, visits }) => {
            const place = placeIndex.get(id);
            const region = placeIndex
              .ancestors(id)
              .map((ancestor) => ancestor.name)
              .slice(0, 2)
              .join('，');
            const dayNumbers = [...new Set(visits.map((visit) => visit.day))];
            return (
              <ListItem
                key={id}
                link={paths.tripPlace(trip.slug, id)}
                title={place?.name ?? id}
                {...(region ? { footer: region } : {})}
                after={`第 ${dayNumbers.join('、')} 天`}
              >
                <span slot="media" className="place-list__icon">
                  <IconMapPin size={22} stroke={1.75} aria-hidden />
                </span>
              </ListItem>
            );
          })}
        </List>
      ) : (
        <Block className="empty-state">
          <p>行程裡還沒有地點。在每天的 stops 用 place 指定 places/ 裡的地點，重新建置後就會出現在這裡。</p>
        </Block>
      )}
    </Page>
  );
}
