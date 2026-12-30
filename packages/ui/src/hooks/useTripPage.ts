import { useCallback, useEffect, useRef } from 'react';
import type { Router } from 'framework7/types';
import type { TravelTab } from '../components/TravelTabbar.js';
import type { SitePaths } from '../paths.js';
import { readTripState, updateTripState } from '../trip-state.js';

const LAUNCH_KEY = 'travel:launched';

function pageContent(anchor: HTMLElement | null): HTMLElement | undefined {
  return anchor?.closest<HTMLElement>('.page-content') ?? undefined;
}

function isStandalone(): boolean {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

function firstLaunch(): boolean {
  try {
    if (sessionStorage.getItem(LAUNCH_KEY)) return false;
    sessionStorage.setItem(LAUNCH_KEY, '1');
    return true;
  } catch {
    return false;
  }
}

export function useTripPage(slug: string, tab: TravelTab, router: Router.Router | undefined, paths: SitePaths) {
  const anchorRef = useRef<HTMLDivElement>(null);

  const saveScroll = useCallback(() => {
    const element = pageContent(anchorRef.current);
    if (element) updateTripState(slug, { scroll: { [tab]: Math.round(element.scrollTop) } });
  }, [slug, tab]);

  useEffect(() => {
    const saved = readTripState(slug);
    const launching = firstLaunch();

    if (launching && isStandalone() && tab === 'itinerary' && saved.page && saved.page !== 'itinerary' && router) {
      const href = saved.page === 'memos' ? paths.tripMemos(slug) : paths.tripTodos(slug);
      router.navigate(href, { reloadCurrent: true, animate: false });
      return;
    }

    updateTripState(slug, { page: tab });
    const top = saved.scroll?.[tab];
    const frame = top
      ? requestAnimationFrame(() => {
          const element = pageContent(anchorRef.current);
          if (element) element.scrollTop = top;
        })
      : undefined;

    const onHide = () => {
      if (document.visibilityState === 'hidden') saveScroll();
    };
    window.addEventListener('pagehide', saveScroll);
    document.addEventListener('visibilitychange', onHide);
    return () => {
      if (frame !== undefined) cancelAnimationFrame(frame);
      saveScroll();
      window.removeEventListener('pagehide', saveScroll);
      document.removeEventListener('visibilitychange', onHide);
    };
  }, [slug, tab, router, paths, saveScroll]);

  return anchorRef;
}
