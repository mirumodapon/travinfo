import { AccordionContent, Block, List, ListItem, NavTitle, Navbar, Page } from 'framework7-react';
import type { Router } from 'framework7/types';
import { BackToList } from '../components/BackToList.js';
import { SettingsLink } from '../components/SettingsLink.js';
import { travelTabbar } from '../components/TravelTabbar.js';
import { useSite, useTrip } from '../site.js';
import { NotFoundPage } from './NotFoundPage.js';

export function MemosPage({ f7route }: { f7route: Router.Route }) {
  const { paths } = useSite();
  const found = useTrip(f7route.params['slug']);
  if (!found) return <NotFoundPage />;
  const { trip, detail } = found;

  return (
    <Page name="memos">
      <Navbar>
        <BackToList />
        <NavTitle>{trip.title}</NavTitle>
        <SettingsLink href={paths.tripSettings(trip.slug)} />
      </Navbar>
      {travelTabbar(paths, trip.slug, 'memos')}
      <Block className="section-heading">
        <h1>備忘錄</h1>
      </Block>
      {detail.memos.length > 0 ? (
        <List strong inset accordionList className="memo-list">
          {detail.memos.map((memo) => (
            <ListItem key={memo.slug} accordionItem title={memo.title}>
              <AccordionContent>
                <div className="prose memo-body" dangerouslySetInnerHTML={{ __html: memo.html }} />
              </AccordionContent>
            </ListItem>
          ))}
        </List>
      ) : (
        <Block className="empty-state">
          <p>還沒有備忘錄。在 travels/{trip.slug}/memos/ 新增 .md 檔，重新建置後就會出現在這裡。</p>
        </Block>
      )}
    </Page>
  );
}
