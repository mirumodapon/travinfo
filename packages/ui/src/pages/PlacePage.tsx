import { IconExternalLink } from '@tabler/icons-react';
import { Block, NavTitle, Navbar, Page } from 'framework7-react';
import type { Router } from 'framework7/types';
import { BackButton } from '../components/BackButton.js';
import { ContentLicense } from '../components/ContentLicense.js';
import { SettingsLink } from '../components/SettingsLink.js';
import { linkLabel } from '../info.js';
import { BookletPlaces, usePlaces, usePlan, useSite, useTrip } from '../site.js';
import { NotFoundPage } from './NotFoundPage.js';
import { useT } from '../i18n/I18nProvider.js';

interface PageProps {
  readonly f7route: Router.Route;
  readonly f7router?: Router.Router;
}

const placeId = (route: Router.Route) => decodeURIComponent(route.params['place'] ?? '');

export function TripPlacePage({ f7route }: PageProps) {
  const { paths } = useSite();
  const t = useT();
  const found = useTrip(f7route.params['slug']);
  if (!found) return <NotFoundPage />;
  return (
    <BookletPlaces detail={found.detail}>
      <Place id={placeId(f7route)} backHref={paths.tripPlaces(found.trip.slug)} backLabel={t.trip.places} settingsHref={paths.tripSettings(found.trip.slug)} />
    </BookletPlaces>
  );
}

export function PlanPlacePage({ f7route }: PageProps) {
  const { paths } = useSite();
  const t = useT();
  const found = usePlan(f7route.params['slug']);
  if (!found) return <NotFoundPage />;
  return (
    <BookletPlaces detail={found.detail}>
      <Place id={placeId(f7route)} backHref={paths.plan(found.plan.slug)} backLabel={t.trip.itinerary} settingsHref={paths.settings} />
    </BookletPlaces>
  );
}

function Place({ id, backHref, backLabel, settingsHref }: { id: string; backHref: string; backLabel: string; settingsHref: string }) {
  const placeIndex = usePlaces();
  const t = useT();
  const place = placeIndex.get(id);
  if (!place) return <NotFoundPage />;
  const region = placeIndex.ancestors(id).map((ancestor) => ancestor.name);

  return (
    <Page name="place">
      <Navbar>
        <BackButton href={backHref} label={backLabel} />
        <NavTitle>{place.name}</NavTitle>
        <SettingsLink href={settingsHref} />
      </Navbar>
      <Block className="place-head">
        <h1>{place.name}</h1>
        {region.length > 0 && <p className="place-head__region">{t.common.region(region)}</p>}
        {place.aliases.length > 0 && <p className="place-head__aliases">{t.places.aliases(place.aliases)}</p>}
        {place.links.length > 0 && (
          <div className="place-head__links">
            {place.links.map((link) => (
              <a key={link.url} href={link.url} target="_blank" rel="noopener" className="external place-head__link">
                <IconExternalLink size={18} stroke={1.75} aria-hidden />
                {linkLabel(link, t)}
              </a>
            ))}
          </div>
        )}
      </Block>
      <Block>
        {place.html ? (
          <div className="prose" dangerouslySetInnerHTML={{ __html: place.html }} />
        ) : place.links.length > 0 ? null : (
          <p className="empty-state">{t.places.noIntro(id)}</p>
        )}
      </Block>
      <ContentLicense license={place.license} />
    </Page>
  );
}
