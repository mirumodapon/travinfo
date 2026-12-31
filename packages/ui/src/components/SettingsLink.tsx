import { IconSettings } from '@tabler/icons-react';
import { Link, NavRight } from 'framework7-react';
import { useT } from '../i18n/I18nProvider.js';

export function SettingsLink({ href }: { href: string }) {
  const t = useT();
  return (
    <NavRight className="nav-plain">
      <Link href={href} iconOnly className="nav-settings" {...{ 'aria-label': t.common.settings }}>
        <IconSettings size={24} stroke={1.75} aria-hidden />
      </Link>
    </NavRight>
  );
}
