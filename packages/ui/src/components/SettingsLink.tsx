import { IconSettings } from '@tabler/icons-react';
import { Link, NavRight } from 'framework7-react';

export function SettingsLink({ href }: { href: string }) {
  return (
    <NavRight className="nav-plain">
      <Link href={href} iconOnly className="nav-settings" {...{ 'aria-label': '設定' }}>
        <IconSettings size={24} stroke={1.75} aria-hidden />
      </Link>
    </NavRight>
  );
}
