import { useMemo } from 'react';
import Framework7 from 'framework7/lite';
import Accordion from 'framework7/components/accordion';
import Checkbox from 'framework7/components/checkbox';
import Input from 'framework7/components/input';
import Searchbar from 'framework7/components/searchbar';
import Framework7React, { App, View } from 'framework7-react';
import { createRoutes } from './routes.js';
import { SiteProvider, type SiteBundle } from './site.js';

Framework7.use([Accordion, Checkbox, Input, Searchbar, Framework7React]);

export interface TravelAppProps {
  readonly site: SiteBundle;
  readonly serverUrl?: URL;
}

export function TravelApp({ site, serverUrl }: TravelAppProps) {
  const routes = useMemo(() => createRoutes(site.config.base), [site.config.base]);
  const initialPath = serverUrl?.pathname ?? window.location.pathname;

  return (
    <SiteProvider bundle={site}>
      <App
        name={site.config.title}
        theme="ios"
        darkMode="auto"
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
