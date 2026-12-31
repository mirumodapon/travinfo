import { IconChevronLeft, IconDeviceMobile, IconLanguage, IconLicense, IconMoon, IconRefresh, IconSun } from '@tabler/icons-react';
import { Block, BlockFooter, BlockTitle, f7, Link, List, ListItem, NavLeft, NavTitle, Navbar, Page } from 'framework7-react';
import type { Router } from 'framework7/types';
import { useEffect, useState, type ComponentType } from 'react';
import { useI18n } from '../i18n/I18nProvider.js';
import type { LocaleChoice } from '../i18n/locale.js';
import { formatVersion } from '../format.js';
import { useSite } from '../site.js';
import { applyUpdate, checkForUpdate } from '../update.js';
import { applyTheme, darkModeFor, readTheme, saveTheme, type ThemeChoice } from '../theme.js';

type Icon = ComponentType<{ size?: number; stroke?: number; 'aria-hidden'?: boolean }>;

const THEMES: readonly { readonly value: ThemeChoice; readonly Icon: Icon }[] = [
  { value: 'system', Icon: IconDeviceMobile },
  { value: 'light', Icon: IconSun },
  { value: 'dark', Icon: IconMoon },
];

const LOCALES: readonly { readonly value: LocaleChoice; readonly Icon: Icon }[] = [
  { value: 'system', Icon: IconDeviceMobile },
  { value: 'zh-Hant', Icon: IconLanguage },
  { value: 'en', Icon: IconLanguage },
];

type UpdateStatus = 'idle' | 'checking' | 'latest' | 'updating' | 'unreachable';

export function SettingsPage({ f7route }: { f7route: Router.Route }) {
  const { paths, config, version, builtAt, commit, pwa } = useSite();
  const [status, setStatus] = useState<UpdateStatus>('idle');
  const { t, choice: locale, choose: chooseLocale } = useI18n();
  const [builtLabel, setBuiltLabel] = useState(builtAt.slice(0, 10));

  useEffect(() => {
    const format = new Intl.DateTimeFormat(t.intl, { dateStyle: 'medium', timeStyle: 'short', hour12: false });
    setBuiltLabel(format.format(new Date(builtAt)));
  }, [builtAt, t.intl]);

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
          <Link href={backHref} back force iconOnly className="nav-back" {...{ 'aria-label': t.common.backTo(slug ? t.booklet.trip : t.booklet.booklets) }}>
            <IconChevronLeft size={24} stroke={1.75} aria-hidden />
          </Link>
        </NavLeft>
        <NavTitle>{t.common.settings}</NavTitle>
      </Navbar>
      <Block className="section-heading">
        <h1>{t.common.settings}</h1>
      </Block>
      <BlockTitle>{t.settings.theme}</BlockTitle>
      <List strong inset className="theme-options">
        {THEMES.map(({ value, Icon }) => (
          <ListItem
            key={value}
            radio
            radioIcon="end"
            name="theme"
            value={value}
            title={t.settings.themes[value]}
            checked={theme === value}
            onChange={() => choose(value)}
          >
            <span slot="media">
              <Icon size={24} stroke={1.75} aria-hidden />
            </span>
          </ListItem>
        ))}
      </List>
      <BlockFooter>{t.settings.themeHint}</BlockFooter>
      <BlockTitle>{t.settings.language}</BlockTitle>
      <List strong inset className="theme-options">
        {LOCALES.map(({ value, Icon }) => (
          <ListItem
            key={value}
            radio
            radioIcon="end"
            name="locale"
            value={value}
            title={t.settings.languages[value]}
            checked={locale === value}
            onChange={() => chooseLocale(value)}
            {...(value === 'system' ? {} : { lang: value })}
          >
            <span slot="media">
              <Icon size={24} stroke={1.75} aria-hidden />
            </span>
          </ListItem>
        ))}
      </List>
      <BlockFooter>{t.settings.languageHint}</BlockFooter>
      <BlockTitle>{t.settings.about}</BlockTitle>
      <List strong inset className="about-list">
        <ListItem title={t.settings.version} after={formatVersion(version, commit)} />
        <ListItem title={t.settings.builtAt} after={builtLabel} />
        <ListItem
          link="#"
          title={t.settings.checkUpdate}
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
        <ListItem link={`${config.base}licenses/chiron-goround-tc.txt`} external target="_blank" title={t.settings.fontLicense} after={t.settings.fontName}>
          <span slot="media">
            <IconLicense size={24} stroke={1.75} aria-hidden />
          </span>
        </ListItem>
      </List>
      <BlockFooter aria-live="polite">
        {pwa ? t.settings.update[status] : t.settings.update.dev}
      </BlockFooter>
    </Page>
  );
}
