import { Button, f7, List, ListInput, Popup } from 'framework7-react';
import { useEffect, useState } from 'react';
import type { UserMemo } from '../local-notes.js';

export interface MemoEditorProps {
  readonly memo: UserMemo | 'new' | undefined;
  readonly onSave: (title: string, body: string) => void;
  readonly onDelete: () => void;
  readonly onClose: () => void;
  readonly slot?: string;
}

export function MemoEditor({ memo, onSave, onDelete, onClose }: MemoEditorProps) {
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
        title: '刪除這則備忘錄？',
        text: '刪除後無法復原。',
        buttons: [
          { text: '取消' },
          {
            text: '刪除',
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
        <Button onClick={onClose}>取消</Button>
        <h2>{editing ? '編輯備忘錄' : '新增備忘錄'}</h2>
        <Button onClick={save} disabled={empty} className="memo-editor__save">
          儲存
        </Button>
      </div>
      <div className="memo-editor__content">
        <List strong inset>
          <ListInput
            label="標題"
            type="text"
            placeholder="例如：租車預約"
            value={title}
            onInput={(event) => setTitle((event.target as HTMLInputElement).value)}
          />
          <ListInput
            label="內容"
            type="textarea"
            resizable
            placeholder="寫下要記得的事"
            value={body}
            onInput={(event) => setBody((event.target as HTMLTextAreaElement).value)}
          />
        </List>
        <p className="memo-editor__hint">只存在這台裝置，不會同步給旅伴。</p>
        {editing && (
          <Button large className="memo-editor__delete" onClick={remove}>
            刪除這則備忘錄
          </Button>
        )}
      </div>
    </Popup>
    </div>
  );
}
