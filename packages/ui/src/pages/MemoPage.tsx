import { IconPencil } from '@tabler/icons-react';
import { Block, Button, NavTitle, Navbar, Page } from 'framework7-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Router } from 'framework7/types';
import type { Trip } from '@travinfo/core';
import { BackButton } from '../components/BackButton.js';
import { MemoEditor } from '../components/MemoEditor.js';
import { SettingsLink } from '../components/SettingsLink.js';
import { useStoredList } from '../hooks/useStoredList.js';
import { memoTitle, parseUserMemos, userMemosKey } from '../local-notes.js';
import { useSite, useTrip } from '../site.js';
import { NotFoundPage } from './NotFoundPage.js';
import { useT } from '../i18n/I18nProvider.js';

interface PageProps {
  readonly f7route: Router.Route;
  readonly f7router?: Router.Router;
}

export function TripMemoPage({ f7route }: PageProps) {
  const found = useTrip(f7route.params['slug']);
  const slug = decodeURIComponent(f7route.params['memo'] ?? '');
  const memo = found?.detail.memos.find((candidate) => candidate.slug === slug);
  if (!found || !memo) return <NotFoundPage />;

  return (
    <MemoShell trip={found.trip} title={memo.title} backTo={memo.refOnly ? 'itinerary' : 'memos'}>
      <Block className="memo-page">
        {memo.catalog && <p className="memo-page__catalog">{memo.catalog}</p>}
        <h1>{memo.title}</h1>
        <MemoBody html={memo.html} anchor={f7route.hash} />
      </Block>
    </MemoShell>
  );
}

function MemoBody({ html, anchor }: { html: string; anchor: string | undefined }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const hash = anchor || window.location.hash;
    if (!hash) return;
    const id = decodeURIComponent(hash.replace(/^#/, ''));
    const heading = ref.current?.querySelector<HTMLElement>(`[id="${CSS.escape(id)}"]`);
    if (!heading) return;
    const frame = requestAnimationFrame(() => {
      heading.scrollIntoView({ block: 'start' });
      heading.classList.add('anchor-target');
    });
    return () => cancelAnimationFrame(frame);
  }, [anchor]);

  return <div ref={ref} className="prose" dangerouslySetInnerHTML={{ __html: html }} />;
}

export function UserMemoPage({ f7route, f7router }: PageProps) {
  const found = useTrip(f7route.params['slug']);
  if (!found) return <NotFoundPage />;
  return <UserMemo trip={found.trip} id={f7route.query['id']} router={f7router} />;
}

function UserMemo({ trip, id, router }: { trip: Trip; id: string | undefined; router: Router.Router | undefined }) {
  const { paths } = useSite();
  const [mine, updateMine, loaded] = useStoredList(userMemosKey(trip.slug), parseUserMemos);
  const [editing, setEditing] = useState(false);
  const t = useT();
  const memo = mine.find((candidate) => candidate.id === id);

  if (!memo) {
    return (
      <MemoShell trip={trip} title={t.trip.memos}>
        {loaded && (
          <Block className="empty-state">
            <p>{t.memos.missing}</p>
          </Block>
        )}
      </MemoShell>
    );
  }

  const save = (title: string, body: string) => {
    const updatedAt = new Date().toISOString();
    updateMine((previous) =>
      previous.map((candidate) => (candidate.id === memo.id ? { ...candidate, title: memoTitle(title, body, t.common.unnamed), body: body.trim(), updatedAt } : candidate)),
    );
  };

  const remove = () => {
    updateMine((previous) => previous.filter((candidate) => candidate.id !== memo.id));
    router?.back(paths.tripMemos(trip.slug), { force: true });
  };

  return (
    <MemoShell trip={trip} title={memo.title}>
      <MemoEditor key="editor" slot="fixed" memo={editing ? memo : undefined} onSave={save} onDelete={remove} onClose={() => setEditing(false)} />
      <Block className="memo-page">
        <p className="memo-page__catalog">{t.memos.mine}</p>
        <h1>{memo.title}</h1>
        {memo.body && <p className="memo-body__text">{memo.body}</p>}
        <Button className="memo-body__edit" onClick={() => setEditing(true)}>
          <IconPencil size={18} stroke={1.75} aria-hidden />
          {t.common.edit}
        </Button>
      </Block>
    </MemoShell>
  );
}

function MemoShell({ trip, title, backTo = 'memos', children }: { trip: Trip; title: string; backTo?: 'memos' | 'itinerary'; children: ReactNode }) {
  const { paths } = useSite();
  const t = useT();
  return (
    <Page name="memo">
      <Navbar>
        {backTo === 'memos' ? (
          <BackButton href={paths.tripMemos(trip.slug)} label={t.trip.memos} />
        ) : (
          <BackButton href={paths.tripItinerary(trip.slug)} label={t.trip.itinerary} />
        )}
        <NavTitle>{title}</NavTitle>
        <SettingsLink href={paths.tripSettings(trip.slug)} />
      </Navbar>
      {children}
    </Page>
  );
}
