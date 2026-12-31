import { IconExternalLink, IconInfoCircle, IconNote } from '@tabler/icons-react';
import { List, ListItem, Sheet } from 'framework7-react';
import type { InfoEntry, InfoKind } from '../info.js';

export interface InfoSheetProps {
  readonly opened: boolean;
  readonly title: string;
  readonly entries: readonly InfoEntry[];
  readonly onClose: () => void;
}

const ICONS: Record<InfoKind, typeof IconInfoCircle> = { place: IconInfoCircle, link: IconExternalLink, memo: IconNote };

export function InfoSheet({ opened, title, entries, onClose }: InfoSheetProps) {
  return (
    <div hidden>
      <Sheet opened={opened} onSheetClosed={onClose} className="info-sheet" style={{ height: 'auto' }} swipeToClose backdrop>
        <h2 className="info-sheet__title">{title}</h2>
        <List strong inset className="info-sheet__list">
          {entries.map((entry) => {
            const Icon = ICONS[entry.kind];
            return (
              <ListItem
                key={`${entry.kind}-${entry.href}`}
                link={entry.href}
                title={entry.label}
                sheetClose
                {...(entry.kind === 'link' ? { external: true, target: '_blank' } : {})}
              >
                <span slot="media" className="info-sheet__icon">
                  <Icon size={22} stroke={1.75} aria-hidden />
                </span>
              </ListItem>
            );
          })}
        </List>
      </Sheet>
    </div>
  );
}
