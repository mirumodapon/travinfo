import { IconChevronLeft } from '@tabler/icons-react';
import { Link, NavLeft } from 'framework7-react';
import { useStandalone } from '../hooks/useStandalone.js';
import { useSite } from '../site.js';

export function BackToList() {
  const { paths } = useSite();
  const standalone = useStandalone();
  if (standalone) return null;
  return (
    <NavLeft>
      <Link href={paths.home} back force iconOnly className="nav-back" {...{ 'aria-label': '回到小書' }}>
        <IconChevronLeft size={24} stroke={1.75} aria-hidden />
      </Link>
    </NavLeft>
  );
}
