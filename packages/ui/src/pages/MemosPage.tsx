import { IconPencil, IconPlus } from '@tabler/icons-react';
import { AccordionContent, Block, BlockTitle, Button, f7, Fab, List, ListItem, NavTitle, Navbar, Page } from 'framework7-react';
import { useEffect, useState } from 'react';
import type { Trip, TripDetail } from '@travinfo/core';
import type { Router } from 'framework7/types';
import { BackButton } from '../components/BackButton.js';
import { SettingsLink } from '../components/SettingsLink.js';
import { MemoEditor } from '../components/MemoEditor.js';
import { useStoredList } from '../hooks/useStoredList.js';
import { useTripPage } from '../hooks/useTripPage.js';
import { memoTitle, newId, parseUserMemos, userMemosKey, type UserMemo } from '../local-notes.js';
import { useSite, useTrip } from '../site.js';
import { readTripState, updateTripState } from '../trip-state.js';
import { NotFoundPage } from './NotFoundPage.js';

export function MemosPage({ f7route, f7router }: { f7route: Router.Route; f7router?: Router.Router }) {
  const found = useTrip(f7route.params['slug']);
  if (!found) return <NotFoundPage />;
  return <Memos trip={found.trip} detail={found.detail} router={f7router} focus={f7route.query['memo']} />;
}

interface MemosProps {
  readonly trip: Trip;
  readonly detail: TripDetail;
  readonly router: Router.Router | undefined;
  readonly focus: string | undefined;
}

function Memos({ trip, detail, router, focus }: MemosProps) {
  const { paths } = useSite();
  const anchorRef = useTripPage(trip.slug, 'memos', router, paths);
  const [mine, updateMine] = useStoredList(userMemosKey(trip.slug), parseUserMemos);
  const [editing, setEditing] = useState<UserMemo | 'new'>();

  useEffect(() => {
    if (focus) updateTripState(trip.slug, { memo: focus });
    const memo = focus ?? readTripState(trip.slug).memo;
    const item = memo ? anchorRef.current?.closest('.page-content')?.querySelector<HTMLElement>(`[data-memo="${CSS.escape(memo)}"]`) : null;
    if (!item || !f7) return;
    f7.accordion.open(item);
    if (!focus) return;
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => item.scrollIntoView({ block: 'start' }));
    });
    return () => cancelAnimationFrame(frame);
  }, [trip.slug, anchorRef, mine.length, focus]);

  const remember = (slug: string) => ({
    onAccordionOpen: () => updateTripState(trip.slug, { memo: slug }),
    onAccordionClose: () => {
      if (readTripState(trip.slug).memo === slug) updateTripState(trip.slug, { memo: null });
    },
  });

  const save = (title: string, body: string) => {
    const updatedAt = new Date().toISOString();
    const finalTitle = memoTitle(title, body);
    if (editing === 'new' || editing === undefined) {
      updateMine((previous) => [{ id: newId(), title: finalTitle, body: body.trim(), updatedAt }, ...previous]);
    } else {
      const { id } = editing;
      updateMine((previous) => previous.map((memo) => (memo.id === id ? { ...memo, title: finalTitle, body: body.trim(), updatedAt } : memo)));
    }
  };

  const remove = () => {
    if (editing === undefined || editing === 'new') return;
    const { id } = editing;
    updateMine((previous) => previous.filter((memo) => memo.id !== id));
  };

  const total = detail.memos.length + mine.length;

  return (
    <Page name="memos">
      <Navbar>
        <BackButton href={paths.trip(trip.slug)} label="旅程" />
        <NavTitle>備忘錄</NavTitle>
        <SettingsLink href={paths.tripSettings(trip.slug)} />
      </Navbar>
      <MemoEditor key="editor" slot="fixed" memo={editing} onSave={save} onDelete={remove} onClose={() => setEditing(undefined)} />
      <Fab key="add" position="right-bottom" slot="fixed" onClick={() => setEditing('new')} aria-label="新增備忘錄" className="add-fab">
        <IconPlus size={26} stroke={2} aria-hidden />
      </Fab>
      <Block className="section-heading">
        <div ref={anchorRef} hidden />
        <h1>備忘錄</h1>
        {total > 0 && <p>{total} 則</p>}
      </Block>
      {detail.memos.length > 0 && (
        <List strong inset accordionList className="memo-list">
          {detail.memos.map((memo) => (
            <ListItem key={memo.slug} accordionItem title={memo.title} data-memo={memo.slug} {...remember(memo.slug)}>
              <AccordionContent>
                <div className="prose memo-body" dangerouslySetInnerHTML={{ __html: memo.html }} />
              </AccordionContent>
            </ListItem>
          ))}
        </List>
      )}
      {mine.length > 0 && (
        <>
          <BlockTitle>我的備忘錄</BlockTitle>
          <List strong inset accordionList className="memo-list">
            {mine.map((memo) => {
              const slug = `mine:${memo.id}`;
              return (
                <ListItem key={memo.id} accordionItem title={memo.title} data-memo={slug} {...remember(slug)}>
                  <AccordionContent>
                    <div className="memo-body">
                      {memo.body && <p className="memo-body__text">{memo.body}</p>}
                      <Button className="memo-body__edit" onClick={() => setEditing(memo)}>
                        <IconPencil size={18} stroke={1.75} aria-hidden />
                        編輯
                      </Button>
                    </div>
                  </AccordionContent>
                </ListItem>
              );
            })}
          </List>
        </>
      )}
      {total === 0 && (
        <Block className="empty-state">
          <p>還沒有備忘錄。按右下角的 + 寫下訂位代號、地址這類要記得的事。</p>
        </Block>
      )}
    </Page>
  );
}
