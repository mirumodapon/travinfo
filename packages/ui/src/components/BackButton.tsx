import { IconChevronLeft } from '@tabler/icons-react';
import { Link, NavLeft } from 'framework7-react';

export function BackButton({ href, label }: { href: string; label: string }) {
  return (
    <NavLeft>
      <Link href={href} back className="nav-back">
        <IconChevronLeft size={24} stroke={1.75} aria-hidden />
        <span>{label}</span>
      </Link>
    </NavLeft>
  );
}
