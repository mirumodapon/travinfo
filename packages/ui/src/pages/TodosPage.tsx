import { IconPlus, IconTrash } from '@tabler/icons-react';
import { Block, BlockTitle, List, ListItem, NavTitle, Navbar, Page } from 'framework7-react';
import type { Router } from 'framework7/types';
import { useState, type FormEvent, type ReactNode } from 'react';
import type { Trip, TripDetail } from '@travinfo/core';
import { BackButton } from '../components/BackButton.js';
import { SettingsLink } from '../components/SettingsLink.js';
import { useTodos } from '../hooks/useTodos.js';
import { useTripPage } from '../hooks/useTripPage.js';
import { userTodoCheckKey } from '../local-notes.js';
import { useSite, useTrip } from '../site.js';
import { NotFoundPage } from './NotFoundPage.js';
import { useT } from '../i18n/I18nProvider.js';

export function TodosPage({ f7route, f7router }: { f7route: Router.Route; f7router?: Router.Router }) {
  const found = useTrip(f7route.params['slug']);
  if (!found) return <NotFoundPage />;
  return <Todos trip={found.trip} detail={found.detail} router={f7router} />;
}

function Todos({ trip, detail, router }: { trip: Trip; detail: TripDetail; router: Router.Router | undefined }) {
  const { paths } = useSite();
  const t = useT();
  const anchorRef = useTripPage(trip.slug, 'todos', router, paths);
  const { checked, toggle, custom, add, remove, total, done } = useTodos(trip.slug, detail.todos);
  const [draft, setDraft] = useState('');

  const submit = (event: FormEvent) => {
    event.preventDefault();
    add(draft);
    setDraft('');
  };

  const row = (key: string, text: string, after?: ReactNode) => (
    <ListItem
      key={key}
      checkbox
      className={checked[key] ? 'todo todo--done' : 'todo'}
      title={text}
      checked={checked[key] ?? false}
      onChange={(event) => toggle(key, (event.target as HTMLInputElement).checked)}
    >
      {after}
    </ListItem>
  );

  return (
    <Page name="todos">
      <Navbar>
        <BackButton href={paths.trip(trip.slug)} label={t.booklet.trip} />
        <NavTitle>{t.trip.todos}</NavTitle>
        <SettingsLink href={paths.tripSettings(trip.slug)} />
      </Navbar>
      <Block className="section-heading">
        <div ref={anchorRef} hidden />
        <h1>{t.trip.todos}</h1>
        {total > 0 && (
          <p aria-live="polite">{t.todos.progress(done, total)}</p>
        )}
      </Block>
      {detail.todos.map((group, index) => (
        <div key={group.title ?? `group-${index}`}>
          {group.title && <BlockTitle>{group.title}</BlockTitle>}
          <List strong inset className="todo-list">
            {group.items.map((item) => row(item.key, item.text))}
          </List>
        </div>
      ))}
      <BlockTitle>{t.todos.mine}</BlockTitle>
      <List strong inset className="todo-list">
        {custom.map((item) =>
          row(
            userTodoCheckKey(item.id),
            item.text,
            <button
              type="button"
              slot="after"
              className="todo__delete"
              aria-label={t.todos.deleteItem(item.text)}
              onClick={(event) => {
                event.preventDefault();
                remove(item.id);
              }}
            >
              <IconTrash size={20} stroke={1.75} aria-hidden />
            </button>,
          ),
        )}
        <li>
          <form className="todo-add" onSubmit={submit}>
            <IconPlus size={22} stroke={1.75} aria-hidden />
            <input
              type="text"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder={t.todos.addPlaceholder}
              aria-label={t.todos.addLabel}
              enterKeyHint="done"
            />
            {draft.trim() && (
              <button type="submit" className="todo-add__submit">
                {t.common.add}
              </button>
            )}
          </form>
        </li>
      </List>
      <Block className="todo-hint">
        <p>{t.todos.deviceOnly}</p>
      </Block>
    </Page>
  );
}
