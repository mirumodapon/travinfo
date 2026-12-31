import { IconPlus } from '@tabler/icons-react';
import { Block, BlockTitle, Fab, List, ListItem, NavTitle, Navbar, Page } from 'framework7-react';
import { useState } from 'react';
import type { Trip, TripDetail } from '@travinfo/core';
import type { Router } from 'framework7/types';
import { BackButton } from '../components/BackButton.js';
import { SettingsLink } from '../components/SettingsLink.js';
import { MemoEditor } from '../components/MemoEditor.js';
import { useStoredList } from '../hooks/useStoredList.js';
import { useTripPage } from '../hooks/useTripPage.js';
import { memoTitle, newId, parseUserMemos, userMemosKey } from '../local-notes.js';
import { groupMemos } from '../memo-groups.js';
import { useSite, useTrip } from '../site.js';
import { NotFoundPage } from './NotFoundPage.js';

export function MemosPage({ f7route, f7router }: { f7route: Router.Route; f7router?: Router.Router }) {
  const found = useTrip(f7route.params['slug']);
  if (!found) return <NotFoundPage />;
  return <Memos trip={found.trip} detail={found.detail} router={f7router} />;
}

function Memos({ trip, detail, router }: { trip: Trip; detail: TripDetail; router: Router.Router | undefined }) {
  const { paths } = useSite();
  const anchorRef = useTripPage(trip.slug, 'memos', router, paths);
  const [mine, updateMine] = useStoredList(userMemosKey(trip.slug), parseUserMemos);
  const [adding, setAdding] = useState(false);

  const add = (title: string, body: string) => {
    const updatedAt = new Date().toISOString();
    updateMine((previous) => [{ id: newId(), title: memoTitle(title, body), body: body.trim(), updatedAt }, ...previous]);
  };

  const total = detail.memos.length + mine.length;

  return (
    <Page name="memos">
      <Navbar>
        <BackButton href={paths.trip(trip.slug)} label="旅程" />
        <NavTitle>備忘錄</NavTitle>
        <SettingsLink href={paths.tripSettings(trip.slug)} />
      </Navbar>
      <MemoEditor key="editor" slot="fixed" memo={adding ? 'new' : undefined} onSave={add} onDelete={() => undefined} onClose={() => setAdding(false)} />
      <Fab key="add" position="right-bottom" slot="fixed" onClick={() => setAdding(true)} aria-label="新增備忘錄" className="add-fab">
        <IconPlus size={26} stroke={2} aria-hidden />
      </Fab>
      <Block className="section-heading">
        <div ref={anchorRef} hidden />
        <h1>備忘錄</h1>
        {total > 0 && <p>{total} 則</p>}
      </Block>
      {groupMemos(detail.memos).map(({ catalog, memos }) => (
        <section key={catalog ?? ''} aria-label={catalog}>
          {catalog && <BlockTitle>{catalog}</BlockTitle>}
          <List strong inset className="memo-list">
            {memos.map((memo) => (
              <ListItem key={memo.slug} link={paths.tripMemo(trip.slug, memo.slug)} title={memo.title} />
            ))}
          </List>
        </section>
      ))}
      {mine.length > 0 && (
        <section aria-label="我的備忘錄">
          <BlockTitle>我的備忘錄</BlockTitle>
          <List strong inset className="memo-list">
            {mine.map((memo) => (
              <ListItem key={memo.id} link={paths.tripUserMemo(trip.slug, memo.id)} title={memo.title} />
            ))}
          </List>
        </section>
      )}
      {total === 0 && (
        <Block className="empty-state">
          <p>還沒有備忘錄。按右下角的 + 寫下訂位代號、地址這類要記得的事。</p>
        </Block>
      )}
    </Page>
  );
}
