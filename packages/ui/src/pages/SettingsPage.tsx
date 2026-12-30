import { IconChevronLeft, IconDeviceMobile, IconLicense, IconMoon, IconRefresh, IconSun } from '@tabler/icons-react';
import { Block, BlockFooter, BlockTitle, f7, Link, List, ListItem, NavLeft, NavTitle, Navbar, Page } from 'framework7-react';
import type { Router } from 'framework7/types';
import { useEffect, useState, type ComponentType } from 'react';
import { useSite } from '../site.js';
import { applyUpdate, checkForUpdate } from '../update.js';
import { applyTheme, darkModeFor, readTheme, saveTheme, type ThemeChoice } from '../theme.js';

interface Option {
  readonly value: ThemeChoice;
  readonly label: string;
  readonly Icon: ComponentType<{ size?: number; stroke?: number; 'aria-hidden'?: boolean }>;
}

const OPTIONS: readonly Option[] = [
  { value: 'system', label: '跟隨系統', Icon: IconDeviceMobile },
  { value: 'light', label: '亮色（Dawn）', Icon: IconSun },
  { value: 'dark', label: '暗色（Main）', Icon: IconMoon },
];

type UpdateStatus = 'idle' | 'checking' | 'latest' | 'updating' | 'unreachable';

const STATUS_TEXT: Record<Exclude<UpdateStatus, 'idle'>, string> = {
  checking: '正在檢查…',
  latest: '已經是最新版本。',
  updating: '有新版本，正在更新，完成後會重新載入。',
  unreachable: '連不上網站，確認有網路後再試一次。',
};

const BUILT_AT = new Intl.DateTimeFormat('zh-TW', { dateStyle: 'medium', timeStyle: 'short', hour12: false });

export function SettingsPage({ f7route }: { f7route: Router.Route }) {
  const { paths, config, builtAt, commit, pwa } = useSite();
  const [status, setStatus] = useState<UpdateStatus>('idle');
  const [builtLabel, setBuiltLabel] = useState(builtAt.slice(0, 10));

  useEffect(() => setBuiltLabel(BUILT_AT.format(new Date(builtAt))), [builtAt]);

  const check = async () => {
    setStatus('checking');
    const result = await checkForUpdate(config.base, { builtAt, commit });
    if (result.kind !== 'available') {
      setStatus(result.kind);
      return;
    }
    setStatus('updating');
    await applyUpdate();
  };

  const slug = f7route.params['slug'];
  const backHref = slug ? paths.trip(slug) : paths.home;
  const [theme, setTheme] = useState<ThemeChoice>('system');

  useEffect(() => setTheme(readTheme()), []);

  const choose = (choice: ThemeChoice) => {
    setTheme(choice);
    saveTheme(choice);
    applyTheme(choice);
    f7?.setDarkMode(darkModeFor(choice));
  };

  return (
    <Page name="settings">
      <Navbar>
        <NavLeft>
          <Link href={backHref} back force iconOnly className="nav-back" {...{ 'aria-label': slug ? '回到旅程' : '回到小書' }}>
            <IconChevronLeft size={24} stroke={1.75} aria-hidden />
          </Link>
        </NavLeft>
        <NavTitle>設定</NavTitle>
      </Navbar>
      <Block className="section-heading">
        <h1>設定</h1>
      </Block>
      <BlockTitle>主題</BlockTitle>
      <List strong inset className="theme-options">
        {OPTIONS.map(({ value, label, Icon }) => (
          <ListItem
            key={value}
            radio
            radioIcon="end"
            name="theme"
            value={value}
            title={label}
            checked={theme === value}
            onChange={() => choose(value)}
          >
            <span slot="media">
              <Icon size={24} stroke={1.75} aria-hidden />
            </span>
          </ListItem>
        ))}
      </List>
      <BlockFooter>跟隨系統會依手機的深淺色設定自動切換。設定只存在這台裝置上。</BlockFooter>
      <BlockTitle>關於</BlockTitle>
      <List strong inset className="about-list">
        <ListItem title="版本" after={commit ?? '開發版'} />
        <ListItem title="建置時間" after={builtLabel} />
        <ListItem
          link="#"
          title="檢查更新"
          className={status === 'checking' || status === 'updating' || !pwa ? 'about-action disabled' : 'about-action'}
          onClick={(event) => {
            event.preventDefault();
            void check();
          }}
          noChevron
        >
          <span slot="media">
            <IconRefresh size={24} stroke={1.75} aria-hidden className={status === 'checking' ? 'spin' : undefined} />
          </span>
        </ListItem>
        <ListItem link={`${config.base}licenses/chiron-goround-tc.txt`} external target="_blank" title="字型授權" after="昭源環方，OFL 1.1">
          <span slot="media">
            <IconLicense size={24} stroke={1.75} aria-hidden />
          </span>
        </ListItem>
      </List>
      <BlockFooter aria-live="polite">
        {!pwa ? '開發模式不檢查更新。' : status === 'idle' ? '有新版本時會下載並重新載入，備忘錄與勾選狀態都會保留。' : STATUS_TEXT[status]}
      </BlockFooter>
    </Page>
  );
}
