import { IconPencil } from '@tabler/icons-react';
import { Block, Button, NavTitle, Navbar, Page } from 'framework7-react';
import { useState, type ReactNode } from 'react';
import type { Router } from 'framework7/types';
import type { Trip } from '@travinfo/core';
import { BackButton } from '../components/BackButton.js';
import { MemoEditor } from '../components/MemoEditor.js';
import { SettingsLink } from '../components/SettingsLink.js';
import { useStoredList } from '../hooks/useStoredList.js';
import { memoTitle, parseUserMemos, userMemosKey } from '../local-notes.js';
import { useSite, useTrip } from '../site.js';
import { NotFoundPage } from './NotFoundPage.js';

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
    <MemoShell trip={found.trip} title={memo.title}>
      <Block className="memo-page">
        {memo.catalog && <p className="memo-page__catalog">{memo.catalog}</p>}
        <h1>{memo.title}</h1>
        <div className="prose" dangerouslySetInnerHTML={{ __html: memo.html }} />
      </Block>
    </MemoShell>
  );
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
  const memo = mine.find((candidate) => candidate.id === id);

  if (!memo) {
    return (
      <MemoShell trip={trip} title="備忘錄">
        {loaded && (
          <Block className="empty-state">
            <p>這台裝置上找不到這則備忘錄，可能已經刪除，或是在別的裝置上寫的。</p>
          </Block>
        )}
      </MemoShell>
    );
  }

  const save = (title: string, body: string) => {
    const updatedAt = new Date().toISOString();
    updateMine((previous) =>
      previous.map((candidate) => (candidate.id === memo.id ? { ...candidate, title: memoTitle(title, body), body: body.trim(), updatedAt } : candidate)),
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
        <p className="memo-page__catalog">我的備忘錄</p>
        <h1>{memo.title}</h1>
        {memo.body && <p className="memo-body__text">{memo.body}</p>}
        <Button className="memo-body__edit" onClick={() => setEditing(true)}>
          <IconPencil size={18} stroke={1.75} aria-hidden />
          編輯
        </Button>
      </Block>
    </MemoShell>
  );
}

function MemoShell({ trip, title, children }: { trip: Trip; title: string; children: ReactNode }) {
  const { paths } = useSite();
  return (
    <Page name="memo">
      <Navbar>
        <BackButton href={paths.tripMemos(trip.slug)} label="備忘錄" />
        <NavTitle>{title}</NavTitle>
        <SettingsLink href={paths.tripSettings(trip.slug)} />
      </Navbar>
      {children}
    </Page>
  );
}
