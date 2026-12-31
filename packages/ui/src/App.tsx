import { useEffect, useMemo } from 'react';
import Framework7 from 'framework7/lite';
import Accordion from 'framework7/components/accordion';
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
import { createRoutes } from './routes.js';
import { SiteProvider, type SiteBundle } from './site.js';
import { applyTheme, darkModeFor, readTheme } from './theme.js';

Framework7.use([Accordion, Checkbox, Dialog, Fab, Input, Popup, Radio, Searchbar, Sheet, Framework7React]);

const DIALOG = { buttonOk: '確定', buttonCancel: '取消', title: '' };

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

  useEffect(() => {
    applyHead(site, pageHead(site, window.location.pathname));
    const onRoute = (route: { path: string }) => applyHead(site, pageHead(site, route.path));
    f7ready((app) => app.on('routeChanged', onRoute));
    return () => f7ready((app) => app.off('routeChanged', onRoute));
  }, [site]);

  return (
    <SiteProvider bundle={site}>
      <App
        name={site.config.title}
        theme="ios"
        darkMode="auto"
        dialog={DIALOG}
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
    </SiteProvider>
  );
}
