import { useEffect, useMemo } from 'react';
import Framework7 from 'framework7/lite';
import Checkbox from 'framework7/components/checkbox';
import Dialog from 'framework7/components/dialog';
import Fab from 'framework7/components/fab';
import Input from 'framework7/components/input';
import Popup from 'framework7/components/popup';
import Radio from 'framework7/components/radio';
import Searchbar from 'framework7/components/searchbar';
import Sheet from 'framework7/components/sheet';
import Framework7React, { App, f7ready, View } from 'framework7-react';
import { applyHead, pageHead } from './head.js';
import { I18nProvider, useT } from './i18n/I18nProvider.js';
import { defaultLocale, MESSAGES } from './i18n/locale.js';
import { createRoutes } from './routes.js';
import { SiteProvider, type SiteBundle } from './site.js';
import { applyTheme, darkModeFor, readTheme } from './theme.js';

Framework7.use([Checkbox, Dialog, Fab, Input, Popup, Radio, Searchbar, Sheet, Framework7React]);


export interface TravelAppProps {
  readonly site: SiteBundle;
  readonly serverUrl?: URL;
}

export function TravelApp({ site, serverUrl }: TravelAppProps) {
  const routes = useMemo(() => createRoutes(site.config.base), [site.config.base]);
  const initialPath = serverUrl?.pathname ?? window.location.pathname;

  useEffect(() => {
    const theme = readTheme();
    applyTheme(theme);
    f7ready((app) => app.setDarkMode(darkModeFor(theme)));
  }, []);

  const fallback = defaultLocale(site.config.lang);
  const t = MESSAGES[fallback];

  return (
    <SiteProvider bundle={site}>
      <I18nProvider fallback={fallback}>
        <LocaleSync site={site} />
        <App
          name={site.config.title}
          theme="ios"
          darkMode="auto"
          dialog={{ buttonOk: t.common.ok, buttonCancel: t.common.cancel, title: '' }}
          routes={routes}
          {...(serverUrl ? { url: serverUrl.href } : {})}
        >
          <View
            main
            url={initialPath}
            browserHistory
            browserHistorySeparator=""
            browserHistoryInitialMatch
            browserHistoryStoreHistory={false}
          />
        </App>
      </I18nProvider>
    </SiteProvider>
  );
}

function LocaleSync({ site }: { site: SiteBundle }) {
  const t = useT();

  useEffect(() => {
    f7ready((app) => {
      app.params.dialog = { ...app.params.dialog, buttonOk: t.common.ok, buttonCancel: t.common.cancel };
    });
  }, [t]);

  useEffect(() => {
    applyHead(site, pageHead(site, window.location.pathname, t));
    const onRoute = (route: { path: string }) => applyHead(site, pageHead(site, route.path, t));
    f7ready((app) => app.on('routeChanged', onRoute));
    return () => f7ready((app) => app.off('routeChanged', onRoute));
  }, [site, t]);

  return null;
}
