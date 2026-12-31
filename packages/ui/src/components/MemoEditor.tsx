import { Button, f7, List, ListInput, Popup } from 'framework7-react';
import { useEffect, useState } from 'react';
import type { UserMemo } from '../local-notes.js';
import { useT } from '../i18n/I18nProvider.js';

export interface MemoEditorProps {
  readonly memo: UserMemo | 'new' | undefined;
  readonly onSave: (title: string, body: string) => void;
  readonly onDelete: () => void;
  readonly onClose: () => void;
  readonly slot?: string;
}

export function MemoEditor({ memo, onSave, onDelete, onClose }: MemoEditorProps) {
  const t = useT();
  const editing = memo !== undefined && memo !== 'new';
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');

  useEffect(() => {
    if (memo === undefined) return;
    setTitle(editing ? memo.title : '');
    setBody(editing ? memo.body : '');
  }, [memo, editing]);

  const empty = title.trim() === '' && body.trim() === '';

  const save = () => {
    if (empty) return;
    onSave(title, body);
    onClose();
  };

  const remove = () => {
    f7.dialog
      .create({
        title: t.memos.deleteConfirm,
        text: t.memos.deleteWarning,
        buttons: [
          { text: t.common.cancel },
          {
            text: t.common.delete,
            cssClass: 'dialog-button-danger',
            onClick: () => {
              onDelete();
              onClose();
            },
          },
        ],
      })
      .open();
  };

  return (
    <div hidden>
    <Popup opened={memo !== undefined} onPopupClosed={onClose} className="memo-editor" swipeToClose>
      <div className="memo-editor__bar">
        <Button onClick={onClose}>{t.common.cancel}</Button>
        <h2>{editing ? t.memos.editTitle : t.memos.newTitle}</h2>
        <Button onClick={save} disabled={empty} className="memo-editor__save">
          {t.common.save}
        </Button>
      </div>
      <div className="memo-editor__content">
        <List strong inset>
          <ListInput
            label={t.memos.titleLabel}
            type="text"
            placeholder={t.memos.titlePlaceholder}
            value={title}
            onInput={(event) => setTitle((event.target as HTMLInputElement).value)}
          />
          <ListInput
            label={t.memos.bodyLabel}
            type="textarea"
            resizable
            placeholder={t.memos.bodyPlaceholder}
            value={body}
            onInput={(event) => setBody((event.target as HTMLTextAreaElement).value)}
          />
        </List>
        <p className="memo-editor__hint">{t.memos.deviceOnly}</p>
        {editing && (
          <Button large className="memo-editor__delete" onClick={remove}>
            {t.memos.deleteButton}
          </Button>
        )}
      </div>
    </Popup>
    </div>
  );
}
