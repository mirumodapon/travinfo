import { IconChevronLeft } from '@tabler/icons-react';
import { Link, NavLeft } from 'framework7-react';
import { useT } from '../i18n/I18nProvider.js';

export function BackButton({ href, label }: { href: string; label: string }) {
  const t = useT();
  return (
    <NavLeft>
      <Link href={href} back iconOnly className="nav-back" {...{ 'aria-label': t.common.backTo(label) }}>
        <IconChevronLeft size={24} stroke={1.75} aria-hidden />
      </Link>
    </NavLeft>
  );
}
