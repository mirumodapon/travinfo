import { IconNotebook, IconPlane } from '@tabler/icons-react';
import type { BookletType } from '@travinfo/core';

const LABEL: Record<BookletType, string> = { trip: '旅程', plan: '行程規劃' };

export function BookletTypeIcon({ type, size = 16 }: { type: BookletType; size?: number }) {
  const Icon = type === 'trip' ? IconPlane : IconNotebook;
  return (
    <span className="type-icon" role="img" aria-label={LABEL[type]} title={LABEL[type]}>
      <Icon size={size} stroke={1.75} aria-hidden />
    </span>
  );
}
