import { IconChevronLeft } from '@tabler/icons-react';
import { Link, NavLeft } from 'framework7-react';
import { useStandalone } from '../hooks/useStandalone.js';
import { useSite } from '../site.js';
import { useT } from '../i18n/I18nProvider.js';

export function BackToList() {
  const { paths } = useSite();
  const t = useT();
  const standalone = useStandalone();
  if (standalone) return null;
  return (
    <NavLeft>
      <Link href={paths.home} back force iconOnly className="nav-back" {...{ 'aria-label': t.common.backTo(t.booklet.booklets) }}>
        <IconChevronLeft size={24} stroke={1.75} aria-hidden />
      </Link>
    </NavLeft>
  );
}
