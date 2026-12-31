import type { SiteBundle } from './site.js';
import { defaultLocale, MESSAGES } from './i18n/locale.js';
import type { Messages } from './i18n/zh-hant.js';
import { sitePaths } from './paths.js';

export interface PageHead {
  readonly title: string;
  readonly trip?: { readonly slug: string; readonly title: string; readonly manifest: string; readonly appleIcon: string };
}

export function pageHead(site: SiteBundle, path: string, t: Messages = MESSAGES[defaultLocale(site.config.lang)]): PageHead {
  const { base, title: siteTitle } = site.config;
  const paths = sitePaths(base);
  const rest = path.startsWith(base) ? path.slice(base.length) : path;
  const [section, slug] = rest.split('/');
  const booklet = site.booklets.find((candidate) => candidate.slug === slug);

  if (section === 'travels' && booklet?.type === 'trip') {
    return {
      title: `${booklet.title} | ${siteTitle}`,
      ...(site.pwa
        ? { trip: { slug: booklet.slug, title: booklet.title, manifest: paths.tripManifest(booklet.slug), appleIcon: paths.tripAppleIcon(booklet.slug) } }
        : {}),
    };
  }
  if (section === 'booklets' && booklet?.type === 'plan') return { title: `${booklet.title} | ${siteTitle}` };
  if (section === 'settings') return { title: `${t.head.settings} | ${siteTitle}` };
  if (rest === '') return { title: siteTitle };
  return { title: `${t.head.notFound} | ${siteTitle}` };
}

export function applyHead(site: SiteBundle, head: PageHead): void {
  document.title = head.title;
  setLink('manifest', head.trip?.manifest);
  setLink('apple-touch-icon', head.trip?.appleIcon);
  setMeta('apple-mobile-web-app-title', head.trip?.title);
  if (head.trip && 'serviceWorker' in navigator) {
    const paths = sitePaths(site.config.base);
    navigator.serviceWorker.register(paths.tripServiceWorker(head.trip.slug), { scope: paths.trip(head.trip.slug) }).catch(() => undefined);
  }
}

function setLink(rel: string, href: string | undefined): void {
  let link = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!href) {
    link?.remove();
    return;
  }
  if (!link) {
    link = document.createElement('link');
    link.rel = rel;
    document.head.append(link);
  }
  if (link.getAttribute('href') !== href) link.setAttribute('href', href);
}

function setMeta(name: string, content: string | undefined): void {
  let meta = document.head.querySelector<HTMLMetaElement>(`meta[name="${name}"]`);
  if (!content) {
    meta?.remove();
    return;
  }
  if (!meta) {
    meta = document.createElement('meta');
    meta.name = name;
    document.head.append(meta);
  }
  meta.content = content;
}
