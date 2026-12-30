import { Block, NavTitle, Navbar, Page } from 'framework7-react';
import type { Router } from 'framework7/types';
import type { Booklet, Day } from '@travel/core';
import { BackButton } from '../components/BackButton.js';
import { usePlan, useSite, useTrip } from '../site.js';
import { visitedPlaces } from '../visits.js';
import { NotFoundPage } from './NotFoundPage.js';

interface PageProps {
  readonly f7route: Router.Route;
  readonly f7router?: Router.Router;
}

const placeId = (route: Router.Route) => decodeURIComponent(route.params['place'] ?? '');

export function TripPlacePage({ f7route }: PageProps) {
  const found = useTrip(f7route.params['slug']);
  if (!found) return <NotFoundPage />;
  return <TripPlace booklet={found.trip} days={found.detail.days} id={placeId(f7route)} />;
}

export function PlanPlacePage({ f7route }: PageProps) {
  const { paths } = useSite();
  const found = usePlan(f7route.params['slug']);
  if (!found) return <NotFoundPage />;
  return <Place booklet={found.plan} days={found.detail.days} id={placeId(f7route)} backHref={paths.plan(found.plan.slug)} backLabel="行程" />;
}

function TripPlace({ booklet, days, id }: { booklet: Booklet; days: readonly Day[]; id: string }) {
  const { paths } = useSite();
  return <Place booklet={booklet} days={days} id={id} backHref={paths.tripPlaces(booklet.slug)} backLabel="景點" />;
}

interface PlaceProps {
  readonly booklet: Booklet;
  readonly days: readonly Day[];
  readonly id: string;
  readonly backHref: string;
  readonly backLabel: string;
}

function Place({ booklet, days, id, backHref, backLabel }: PlaceProps) {
  const { placeIndex } = useSite();
  const place = placeIndex.get(id);
  if (!place) return <NotFoundPage />;
  const region = placeIndex.ancestors(id).map((ancestor) => ancestor.name);
  const visits = visitedPlaces(days).find((entry) => entry.id === id)?.visits ?? [];

  return (
    <Page name="place">
      <Navbar>
        <BackButton href={backHref} label={backLabel} />
        <NavTitle>{place.name}</NavTitle>
      </Navbar>
      <Block className="place-head">
        <h1>{place.name}</h1>
        {region.length > 0 && <p className="place-head__region">{region.join('，')}</p>}
        {place.aliases.length > 0 && <p className="place-head__aliases">也叫 {place.aliases.join('、')}</p>}
      </Block>
      {visits.length > 0 && (
        <Block className="place-visits">
          <h2>在{booklet.type === 'trip' ? '這趟旅程' : '這份規劃'}裡</h2>
          <ul>
            {visits.map((visit, index) => (
              <li key={index}>
                <span>第 {visit.day} 天</span>
                <time>{visit.time}</time>
                {visit.title && <span>{visit.title}</span>}
              </li>
            ))}
          </ul>
        </Block>
      )}
      <Block>
        {place.html ? (
          <div className="prose" dangerouslySetInnerHTML={{ __html: place.html }} />
        ) : (
          <p className="empty-state">還沒有介紹。在 places/ 裡的 {id}.md 寫下內文，重新建置後就會出現在這裡。</p>
        )}
      </Block>
    </Page>
  );
}
