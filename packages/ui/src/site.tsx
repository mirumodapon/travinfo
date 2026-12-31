import { createContext, useContext, useMemo, type ReactNode } from 'react';
import {
  createPlaceIndex,
  type Booklet,
  type Place,
  type PlaceIndex,
  type Plan,
  type PlanDetail,
  type ResolvedTravelConfig,
  type SiteDetails,
  type Trip,
  type TripDetail,
} from '@travinfo/core';
import type { BannerImage } from './banner.js';
import { sitePaths, type SitePaths } from './paths.js';

export interface SiteBundle {
  readonly config: ResolvedTravelConfig;
  readonly booklets: readonly Booklet[];
  readonly places: readonly Place[];
  readonly details: SiteDetails;
  readonly version: string;
  readonly builtAt: string;
  readonly commit?: string;
  readonly pwa: boolean;
  readonly banners: Readonly<Record<string, BannerImage>>;
}

export interface Site extends SiteBundle {
  readonly placeIndex: PlaceIndex;
  readonly paths: SitePaths;
}

const SiteContext = createContext<Site | null>(null);
const PlacesContext = createContext<PlaceIndex | null>(null);

export function SiteProvider({ bundle, children }: { bundle: SiteBundle; children: ReactNode }) {
  const site = useMemo(
    () => ({ ...bundle, placeIndex: createPlaceIndex(bundle.places), paths: sitePaths(bundle.config.base) }),
    [bundle],
  );
  return <SiteContext value={site}>{children}</SiteContext>;
}

export function useSite(): Site {
  const site = useContext(SiteContext);
  if (!site) throw new Error('useSite must be used inside SiteProvider');
  return site;
}

export function BookletPlaces({ detail, children }: { detail: PlanDetail | TripDetail; children: ReactNode }) {
  const { places, placeIndex } = useSite();
  const index = useMemo(
    () => (detail.places.length === 0 ? placeIndex : createPlaceIndex([...places, ...detail.places])),
    [detail.places, places, placeIndex],
  );
  return <PlacesContext value={index}>{children}</PlacesContext>;
}

export function usePlaces(): PlaceIndex {
  const scoped = useContext(PlacesContext);
  const { placeIndex } = useSite();
  return scoped ?? placeIndex;
}

export function useTrip(slug: string | undefined): { trip: Trip; detail: TripDetail } | undefined {
  const { booklets, details } = useSite();
  const trip = booklets.find((booklet): booklet is Trip => booklet.type === 'trip' && booklet.slug === slug);
  const detail = slug === undefined ? undefined : details.trips[slug];
  return trip && detail ? { trip, detail } : undefined;
}

export function usePlan(slug: string | undefined): { plan: Plan; detail: PlanDetail } | undefined {
  const { booklets, details } = useSite();
  const plan = booklets.find((booklet): booklet is Plan => booklet.type === 'plan' && booklet.slug === slug);
  const detail = slug === undefined ? undefined : details.plans[slug];
  return plan && detail ? { plan, detail } : undefined;
}
