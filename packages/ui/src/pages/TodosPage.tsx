import { Block, BlockTitle, List, ListItem, NavTitle, Navbar, Page } from 'framework7-react';
import type { Router } from 'framework7/types';
import type { Trip, TripDetail } from '@travel/core';
import { BackToList } from '../components/BackToList.js';
import { SettingsLink } from '../components/SettingsLink.js';
import { travelTabbar } from '../components/TravelTabbar.js';
import { useTodoState } from '../hooks/useTodoState.js';
import { useTripPage } from '../hooks/useTripPage.js';
import { useSite, useTrip } from '../site.js';
import { NotFoundPage } from './NotFoundPage.js';

export function TodosPage({ f7route, f7router }: { f7route: Router.Route; f7router?: Router.Router }) {
  const found = useTrip(f7route.params['slug']);
  if (!found) return <NotFoundPage />;
  return <Todos trip={found.trip} detail={found.detail} router={f7router} />;
}

function Todos({ trip, detail, router }: { trip: Trip; detail: TripDetail; router: Router.Router | undefined }) {
  const { paths } = useSite();
  const anchorRef = useTripPage(trip.slug, 'todos', router, paths);
  const { checked, toggle } = useTodoState(trip.slug, detail.todos);
  const items = detail.todos.flatMap((group) => group.items);
  const doneCount = items.filter((item) => checked[item.key]).length;

  return (
    <Page name="todos">
      <Navbar>
        <BackToList />
        <NavTitle>{trip.title}</NavTitle>
        <SettingsLink href={paths.tripSettings(trip.slug)} />
      </Navbar>
      {travelTabbar(paths, trip.slug, 'todos')}
      <Block className="section-heading">
        <div ref={anchorRef} hidden />
        <h1>待辦</h1>
        {items.length > 0 && (
          <p aria-live="polite">
            完成 {doneCount} / {items.length}
          </p>
        )}
      </Block>
      {items.length === 0 && (
        <Block className="empty-state">
          <p>還沒有待辦事項。在 travels/{trip.slug}/todos.md 用 - [ ] 寫下要做的事，重新建置後就會出現在這裡。</p>
        </Block>
      )}
      {detail.todos.map((group, index) => (
        <div key={group.title ?? `group-${index}`}>
          {group.title && <BlockTitle>{group.title}</BlockTitle>}
          <List strong inset className="todo-list">
            {group.items.map((item) => (
              <ListItem
                key={item.key}
                checkbox
                className={checked[item.key] ? 'todo todo--done' : 'todo'}
                title={item.text}
                checked={checked[item.key] ?? false}
                onChange={(event) => toggle(item.key, (event.target as HTMLInputElement).checked)}
              />
            ))}
          </List>
        </div>
      ))}
    </Page>
  );
}
