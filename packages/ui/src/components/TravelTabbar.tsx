import { IconChecklist, IconNotes, IconRoute } from '@tabler/icons-react';
import { Link, Toolbar } from 'framework7-react';
import type { ComponentType } from 'react';
import type { SitePaths } from '../paths.js';

export type TravelTab = 'itinerary' | 'memos' | 'todos';

interface TabDef {
  readonly tab: TravelTab;
  readonly label: string;
  readonly Icon: ComponentType<{ size?: number; stroke?: number; 'aria-hidden'?: boolean }>;
}

const TABS: readonly TabDef[] = [
  { tab: 'itinerary', label: '行程', Icon: IconRoute },
  { tab: 'memos', label: '備忘錄', Icon: IconNotes },
  { tab: 'todos', label: '待辦', Icon: IconChecklist },
];

export function travelTabbar(paths: SitePaths, slug: string, active: TravelTab) {
  const href = { itinerary: paths.trip(slug), memos: paths.tripMemos(slug), todos: paths.tripTodos(slug) };

  return (
    <Toolbar tabbar icons bottom className="travel-tabbar">
      {TABS.map(({ tab, label, Icon }) => (
        <Link
          key={tab}
          href={href[tab]}
          reloadCurrent
          animate={false}
          className={tab === active ? 'tab-link tab-link-active' : 'tab-link'}
          {...(tab === active ? { 'aria-current': 'page' } : {})}
        >
          <Icon size={26} stroke={1.75} aria-hidden />
          <span className="tabbar-label">{label}</span>
        </Link>
      ))}
    </Toolbar>
  );
}
