import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { createPlaceIndex, type Booklet, type Place, type PlaceIndex, type ResolvedTravelConfig } from '@travel/core';

export interface SiteBundle {
  readonly config: ResolvedTravelConfig;
  readonly booklets: readonly Booklet[];
  readonly places: readonly Place[];
  readonly builtAt: string;
}

export interface Site extends SiteBundle {
  readonly placeIndex: PlaceIndex;
}

const SiteContext = createContext<Site | null>(null);

export function SiteProvider({ bundle, children }: { bundle: SiteBundle; children: ReactNode }) {
  const site = useMemo(() => ({ ...bundle, placeIndex: createPlaceIndex(bundle.places) }), [bundle]);
  return <SiteContext value={site}>{children}</SiteContext>;
}

export function useSite(): Site {
  const site = useContext(SiteContext);
  if (!site) throw new Error('useSite must be used inside SiteProvider');
  return site;
}
