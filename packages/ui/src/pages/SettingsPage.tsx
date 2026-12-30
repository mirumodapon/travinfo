import { IconChevronLeft, IconDeviceMobile, IconMoon, IconSun } from '@tabler/icons-react';
import { Block, BlockFooter, BlockTitle, f7, Link, List, ListItem, NavLeft, NavTitle, Navbar, Page } from 'framework7-react';
import type { Router } from 'framework7/types';
import { useEffect, useState, type ComponentType } from 'react';
import { useSite } from '../site.js';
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

export function SettingsPage({ f7route }: { f7route: Router.Route }) {
  const { paths } = useSite();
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
          <Link href={backHref} back force className="nav-back">
            <IconChevronLeft size={24} stroke={1.75} aria-hidden />
            <span>返回</span>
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
    </Page>
  );
}
